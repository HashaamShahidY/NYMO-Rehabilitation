<?php
/**
 * Phone and email checks for the Book a Demo form.
 *
 *   Format   the same rules as lib/core/contact.ts in the Next.js project (change both together).
 *   Phone    a code by text, WhatsApp or phone call, sent and checked by Twilio Verify.
 *            Off until the Twilio details are saved under Settings > NYMO verification.
 *   Email    a 6-digit code emailed by this WordPress site itself. No outside account needed.
 *
 * A correct code earns a signed pass (30 minutes). nymo_enquiry() refuses an enquiry without one, so
 * skipping the checks in the browser gets nobody past them.
 */

if (!defined('ABSPATH')) {
	exit;
}

const NYMO_VERIFY_WAYS = array('sms' => 'Text message (SMS)', 'whatsapp' => 'WhatsApp', 'call' => 'Phone call');

/* ---------------------------------------------------------------- settings */

function nymo_verify_settings() {
	$s = get_option('nymo_verify');
	$s = is_array($s) ? $s : array();
	return array(
		'sid'     => isset($s['sid']) ? (string) $s['sid'] : '',
		'token'   => isset($s['token']) ? (string) $s['token'] : '',
		'service' => isset($s['service']) ? (string) $s['service'] : '',
		'ways'    => isset($s['ways']) ? array_values(array_intersect(array_keys(NYMO_VERIFY_WAYS), (array) $s['ways'])) : array('sms', 'call'),
		'email'   => !isset($s['email']) || $s['email'], // on unless switched off
	);
}

/** Ways to send a phone code that are switched on (none until Twilio is set up) */
function nymo_phone_ways() {
	$s = nymo_verify_settings();
	return $s['sid'] !== '' && $s['token'] !== '' && $s['service'] !== '' ? $s['ways'] : array();
}

add_action('admin_menu', function () {
	add_options_page('NYMO verification', 'NYMO verification', 'manage_options', 'nymo-verify', 'nymo_verify_page');
});

add_action('admin_init', function () {
	register_setting('nymo_verify', 'nymo_verify', array('type' => 'array', 'sanitize_callback' => 'nymo_verify_sanitize'));
});

function nymo_verify_sanitize($in) {
	$in  = is_array($in) ? $in : array();
	$old = nymo_verify_settings();
	$get = function ($key) use ($in) {
		return isset($in[$key]) && is_string($in[$key]) ? trim($in[$key]) : '';
	};
	$out = array(
		'sid'     => $get('sid'),
		'service' => $get('service'),
		// The saved token is never shown again; an empty box keeps it, clearing the Account SID removes it
		'token'   => $get('sid') === '' ? '' : ($get('token') !== '' ? $get('token') : $old['token']),
		'ways'    => array_values(array_intersect(array_keys(NYMO_VERIFY_WAYS), isset($in['ways']) ? (array) $in['ways'] : array())),
		'email'   => !empty($in['email']),
	);
	foreach (array('sid' => array('~^AC[0-9a-f]{32}$~i', 'Account SID starts with AC'), 'service' => array('~^VA[0-9a-f]{32}$~i', 'Verify Service SID starts with VA'), 'token' => array('~^[0-9a-z]{32}$~i', 'Auth Token has 32 letters and numbers')) as $key => $rule) {
		if ($out[$key] !== '' && !preg_match($rule[0], $out[$key])) {
			add_settings_error('nymo_verify', 'nymo_' . $key, 'Not saved: the ' . $rule[1] . '. Copy it again from Twilio.');
			$out[$key] = $old[$key];
		}
	}
	return $out;
}

function nymo_verify_page() {
	if (!current_user_can('manage_options')) {
		return;
	}
	$s  = nymo_verify_settings();
	$on = nymo_phone_ways();
	?>
	<div class="wrap">
		<h1>NYMO verification</h1>
		<p>The Book a Demo form always checks that the phone number and email address are written correctly. Here you choose whether people must also enter a code to prove they are theirs.</p>
		<p><b>Phone codes:</b> <?php echo $on ? 'on (' . esc_html(implode(', ', array_intersect_key(NYMO_VERIFY_WAYS, array_flip($on)))) . ')' : 'off'; ?> &nbsp; <b>Email codes:</b> <?php echo $s['email'] ? 'on' : 'off'; ?></p>
		<form method="post" action="options.php">
			<?php settings_fields('nymo_verify'); ?>
			<h2>Email</h2>
			<label><input type="checkbox" name="nymo_verify[email]" value="1" <?php checked($s['email']); ?> /> Email a code to check the address</label>
			<p class="description">Sent by this site, like its other emails. Send yourself a test request: if the code does not arrive, switch this off or set up an SMTP plugin, or nobody can finish the form.</p>
			<h2>Phone</h2>
			<p>Codes to phones are sent by Twilio, which charges for each one. Create a Verify service at twilio.com and copy these three values from there.</p>
			<table class="form-table" role="presentation">
				<tr><th><label for="nymo_sid">Account SID</label></th><td><input class="regular-text" id="nymo_sid" name="nymo_verify[sid]" value="<?php echo esc_attr($s['sid']); ?>" placeholder="AC…" autocomplete="off" /></td></tr>
				<tr><th><label for="nymo_token">Auth Token</label></th><td><input class="regular-text" type="password" id="nymo_token" name="nymo_verify[token]" value="" placeholder="<?php echo $s['token'] !== '' ? 'Saved. Leave empty to keep it' : ''; ?>" autocomplete="new-password" /></td></tr>
				<tr><th><label for="nymo_service">Verify Service SID</label></th><td><input class="regular-text" id="nymo_service" name="nymo_verify[service]" value="<?php echo esc_attr($s['service']); ?>" placeholder="VA…" autocomplete="off" /></td></tr>
				<tr><th>Send codes by</th><td>
					<?php foreach (NYMO_VERIFY_WAYS as $way => $label) { ?>
						<label><input type="checkbox" name="nymo_verify[ways][]" value="<?php echo esc_attr($way); ?>" <?php checked(in_array($way, $s['ways'], true)); ?> /> <?php echo esc_html($label); ?></label><br />
					<?php } ?>
					<p class="description">Landlines can only get a phone call, so keep it ticked. Tick WhatsApp only once your WhatsApp business sender is approved and added to the Verify service.</p>
				</td></tr>
			</table>
			<?php submit_button(); ?>
		</form>
	</div>
	<?php
}

/* ---------------------------------------------------------------- format */

/** array(e164, mobile) or an error code. UK numbers, however people write them */
function nymo_parse_phone($raw) {
	$raw = trim((string) $raw);
	if (!preg_match('~^\+?[\d\s().\-]+$~D', $raw)) {
		return 'phone_format';
	}
	$n = preg_replace('~^00~', '+', preg_replace('~[^\d+]~', '', $raw));
	if ($n[0] === '+') {
		if (strpos($n, '+44') !== 0) {
			return 'phone_country';
		}
		$n = preg_replace('~^0~', '', substr($n, 3));
	} elseif ($n[0] === '0') {
		$n = substr($n, 1);
	} else {
		return 'phone_format';
	}
	if (strlen($n) === 10 && preg_match('~^(9|8[47]|70|76(?!24))~', $n)) {
		return 'phone_premium';
	}
	$mobile = (bool) preg_match('~^7([1-57-9]\d{8}|624\d{6})$~D', $n);
	if (!$mobile && !preg_match('~^(1[1-9]\d{7,8}|2[03489]\d{8}|3[0347]\d{8}|5[56]\d{8}|80[08]\d{6,7})$~D', $n)) {
		return 'phone_format';
	}
	return array('+44' . $n, $mobile);
}

function nymo_valid_email($v) {
	$at     = strrpos($v, '@');
	$local  = substr($v, 0, (int) $at);
	$atom   = '[a-z0-9!#$%&\'*+/=?^_`{|}\~-]+';
	$domain = $at ? substr($v, $at + 1) : '';
	return $at && strlen($v) <= 160 && strlen($local) <= 64
		&& preg_match('~^' . $atom . '(\.' . $atom . ')*$~iD', $local)
		&& preg_match('~^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+([a-z]{2,24}|xn--[a-z0-9-]{2,59})$~iD', $domain);
}

/** False only when DNS clearly works here and says the domain takes no email */
function nymo_receives_email($domain) {
	if (!function_exists('checkdnsrr')) {
		return true;
	}
	$d = $domain . '.';
	if (@checkdnsrr($d, 'MX') || @checkdnsrr($d, 'A') || @checkdnsrr($d, 'AAAA')) {
		return true;
	}
	return !@checkdnsrr('google.com.', 'MX');
}

/** Checks both values. array(contact) or array('errors' => ...) */
function nymo_check_contact($phone, $email) {
	$errors = array();
	$ways   = nymo_phone_ways();
	$p      = nymo_parse_phone($phone);
	$email  = strtolower(trim((string) $email));
	if (is_string($p)) {
		$errors['phone'] = $p;
	} else {
		$allowed = $p[1] ? $ways : array_values(array_intersect($ways, array('call')));
		if ($ways && !$allowed) {
			$errors['phone'] = 'phone_mobile';
		}
	}
	if (!nymo_valid_email($email) || !is_email($email)) {
		$errors['email'] = 'email_format';
	} elseif (!nymo_receives_email(substr($email, strrpos($email, '@') + 1))) {
		$errors['email'] = 'email_domain';
	}
	if ($errors) {
		return array('errors' => $errors);
	}
	$s = nymo_verify_settings();
	return array('phone' => $p[0], 'email' => $email, 'channels' => $allowed, 'emailCode' => $s['email']);
}

/* ---------------------------------------------------------------- codes */

add_action('rest_api_init', function () {
	foreach (array('begin', 'start', 'check') as $name) {
		register_rest_route('nymo/v1', '/verify/' . $name, array(
			'methods'             => 'POST',
			'callback'            => 'nymo_verify_' . $name,
			'permission_callback' => '__return_true', // public form
		));
	}
});

function nymo_verify_reply($status, $body) {
	$r = new WP_REST_Response($body, $status);
	$r->header('Cache-Control', 'no-store');
	return $r;
}

function nymo_verify_param(WP_REST_Request $request, $key) {
	$p = (array) $request->get_json_params();
	return isset($p[$key]) && is_string($p[$key]) ? substr($p[$key], 0, 200) : '';
}

/** Counts a visit; true once there were more than $max in $seconds */
function nymo_too_many($name, $who, $max, $seconds) {
	$key  = 'nymo_v_' . md5($name . '|' . $who);
	$seen = get_transient($key);
	$seen = is_array($seen) && $seen[1] > time() ? $seen : array(0, time() + $seconds);
	$seen[0]++;
	set_transient($key, $seen, max(1, $seen[1] - time()));
	return $seen[0] > $max;
}

function nymo_verify_ip() {
	return isset($_SERVER['REMOTE_ADDR']) ? sanitize_text_field(wp_unslash($_SERVER['REMOTE_ADDR'])) : '';
}

function nymo_verify_begin(WP_REST_Request $request) {
	if (nymo_too_many('begin', nymo_verify_ip(), 60, HOUR_IN_SECONDS)) {
		return nymo_verify_reply(429, array('ok' => false, 'error' => 'too_many'));
	}
	$c = nymo_check_contact(nymo_verify_param($request, 'phone'), nymo_verify_param($request, 'email'));
	return isset($c['errors']) ? nymo_verify_reply(400, array('ok' => false, 'errors' => $c['errors'])) : nymo_verify_reply(200, array('ok' => true) + $c);
}

/** The tidied address or number a code may go to, or '' */
function nymo_verify_target($kind, $to) {
	if ($kind === 'email') {
		$to = strtolower(trim($to));
		return nymo_valid_email($to) && is_email($to) ? $to : '';
	}
	$p = nymo_parse_phone($to);
	return is_array($p) ? $p[0] : '';
}

function nymo_verify_start(WP_REST_Request $request) {
	$way  = nymo_verify_param($request, 'channel');
	$kind = $way === 'email' ? 'email' : 'phone';
	$to   = nymo_verify_target($kind, nymo_verify_param($request, 'to'));
	$s    = nymo_verify_settings();
	$p    = $kind === 'phone' && $to !== '' ? nymo_parse_phone($to) : null;
	if ($to === '' || ($kind === 'email' ? !$s['email'] : (!in_array($way, nymo_phone_ways(), true) || (!$p[1] && $way !== 'call')))) {
		return nymo_verify_reply(400, array('ok' => false, 'error' => 'invalid'));
	}
	if (nymo_too_many('start', nymo_verify_ip(), 15, HOUR_IN_SECONDS) || nymo_too_many('to', $to, 5, 10 * MINUTE_IN_SECONDS)) {
		return nymo_verify_reply(429, array('ok' => false, 'error' => 'too_many'));
	}
	if ($kind === 'email') {
		$code = (string) wp_rand(100000, 999999);
		$body = "Your code is $code\n\nEnter it on the NYMO Rehabilitation website to finish your request. It lasts 10 minutes.\n\nIf you did not ask for this, you can ignore this email.";
		set_transient('nymo_c_' . md5($to), array('hash' => wp_hash($to . '|' . $code), 'tries' => 0, 'until' => time() + 600), 600);
		if (wp_mail($to, $code . ' is your NYMO code', $body)) {
			return nymo_verify_reply(200, array('ok' => true));
		}
		error_log('NYMO verify: WordPress could not send the email code');
		return nymo_verify_reply(502, array('ok' => false, 'error' => 'unavailable'));
	}
	$r = nymo_twilio('Verifications', array('To' => $to, 'Channel' => $way) + ($way === 'call' ? array('Locale' => 'en-GB') : array()));
	if ($r['status'] === 201 || $r['status'] === 200) {
		return nymo_verify_reply(200, array('ok' => true));
	}
	if ($r['status'] === 429 || in_array($r['code'], array(60203, 60207, 60212), true)) {
		return nymo_verify_reply(429, array('ok' => false, 'error' => 'too_many'));
	}
	if (in_array($r['code'], array(60200, 60205, 21211, 21614), true)) {
		return nymo_verify_reply(400, array('ok' => false, 'error' => 'bad_number'));
	}
	error_log('NYMO verify: Twilio refused a ' . $way . ' code (HTTP ' . $r['status'] . ', code ' . $r['code'] . ')');
	return nymo_verify_reply(502, array('ok' => false, 'error' => 'unavailable'));
}

function nymo_verify_check(WP_REST_Request $request) {
	$kind = nymo_verify_param($request, 'kind') === 'email' ? 'email' : 'phone';
	$to   = nymo_verify_target($kind, nymo_verify_param($request, 'to'));
	$code = preg_replace('~\s~', '', nymo_verify_param($request, 'code'));
	$bad  = function ($status, $error) {
		return nymo_verify_reply($status, array('ok' => false, 'error' => $error));
	};
	if (nymo_too_many('check', nymo_verify_ip(), 60, HOUR_IN_SECONDS)) {
		return $bad(429, 'too_many');
	}
	if ($to === '' || !preg_match('~^\d{4,10}$~D', $code)) {
		return $bad(400, 'wrong');
	}
	if ($kind === 'email') {
		$key  = 'nymo_c_' . md5($to);
		$held = get_transient($key);
		if (!is_array($held) || $held['until'] < time()) {
			return $bad(410, 'expired');
		}
		if ($held['tries'] >= 5) {
			return $bad(410, 'expired'); // five wrong codes: a new one is needed
		}
		if (!hash_equals($held['hash'], wp_hash($to . '|' . $code))) {
			$held['tries']++;
			set_transient($key, $held, max(1, $held['until'] - time()));
			return $bad(400, 'wrong');
		}
		delete_transient($key);
	} else {
		if (!nymo_phone_ways()) {
			return $bad(400, 'wrong');
		}
		$r = nymo_twilio('VerificationCheck', array('To' => $to, 'Code' => $code));
		if ($r['status'] === 404) {
			return $bad(410, 'expired');
		}
		if ($r['status'] === 429 || $r['code'] === 60202) {
			return $bad(429, 'too_many');
		}
		if ($r['status'] !== 200 && $r['status'] !== 201) {
			error_log('NYMO verify: code check failed (HTTP ' . $r['status'] . ', code ' . $r['code'] . ')');
			return $bad(502, 'unavailable');
		}
		if ($r['state'] !== 'approved') {
			return $bad(400, 'wrong');
		}
	}
	$until = time() + 30 * MINUTE_IN_SECONDS;
	return nymo_verify_reply(200, array('ok' => true, 'pass' => $until . '.' . nymo_verify_sign($kind, $to, $until)));
}

function nymo_twilio($path, $form) {
	$s = nymo_verify_settings();
	$r = wp_remote_post('https://verify.twilio.com/v2/Services/' . rawurlencode($s['service']) . '/' . $path, array(
		'timeout' => 12,
		'headers' => array('Authorization' => 'Basic ' . base64_encode($s['sid'] . ':' . $s['token'])),
		'body'    => $form,
	));
	if (is_wp_error($r)) {
		return array('status' => 504, 'code' => 0, 'state' => '');
	}
	$b = json_decode(wp_remote_retrieve_body($r), true);
	return array(
		'status' => (int) wp_remote_retrieve_response_code($r),
		'code'   => isset($b['code']) ? (int) $b['code'] : 0,
		'state'  => isset($b['status']) && is_string($b['status']) ? $b['status'] : '',
	);
}

function nymo_verify_sign($kind, $to, $until) {
	return hash_hmac('sha256', $kind . '|' . $to . '|' . $until, wp_salt('auth') . 'nymo-verify');
}

function nymo_pass_ok($kind, $to, $pass) {
	$x = explode('.', $pass);
	return count($x) === 2 && ctype_digit($x[0]) && (int) $x[0] >= time() && hash_equals(nymo_verify_sign($kind, $to, (int) $x[0]), $x[1]);
}
