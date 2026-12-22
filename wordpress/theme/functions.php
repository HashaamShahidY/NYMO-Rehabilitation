<?php
/**
 * NYMO Rehabilitation theme.
 *
 * Serves the pre-built NYMO Rehabilitation site through WordPress, page for page:
 *   pages/   the pages (HTML), their client-navigation data (.txt), robots.txt and sitemap.xml.
 *            Not reachable directly (pages/.htaccess); only through the router below.
 *   _next/   scripts, styles and fonts, loaded straight from the theme folder.
 *   images/, logo.svg, og.jpg, icon.svg, apple-icon.png   photos and icons.
 *
 * The router runs before WordPress picks a template, so every front-end address is answered from
 * pages/ (or with the site's own 404 page). wp-admin, wp-login.php and the REST API are untouched.
 * Book a Demo posts to /wp-json/nymo/v1/enquiry, which emails the enquiry and keeps a copy under
 * Enquiries in wp-admin.
 *
 * Built by `npm run build:wp` in the Next.js project; do not edit the generated folders by hand.
 */

if (!defined('ABSPATH')) {
	exit;
}

/** Origin baked into the build (canonical links, sitemap, schema). Swapped for this site's address. */
const NYMO_BUILD_ORIGIN = '__NYMO_BUILD_ORIGIN__'; // filled in by scripts/build-wp.mjs
/** Make webhook that fills the sales sheet; filled in by scripts/build-wp.mjs, can be changed in Settings > General */
const NYMO_BUILD_WEBHOOK = '__NYMO_WEBHOOK__';
/** Folder name the build expects: scripts and styles load from /wp-content/themes/<this>/_next/ */
const NYMO_THEME_SLUG = 'nymo-rehabilitation';

const NYMO_TYPES = array(
	'html' => 'text/html; charset=utf-8',
	'txt'  => 'text/plain; charset=utf-8',
	'xml'  => 'application/xml; charset=utf-8',
	'svg'  => 'image/svg+xml',
	'png'  => 'image/png',
	'jpg'  => 'image/jpeg',
	'jpeg' => 'image/jpeg',
	'webp' => 'image/webp',
	'avif' => 'image/avif',
	'ico'  => 'image/x-icon',
);

// Phone and email checks for the Book a Demo form
require __DIR__ . '/verify.php';

/* ---------------------------------------------------------------- setup */

add_action('after_setup_theme', function () {
	add_theme_support('title-tag');
});

// The site has its own sitemap.xml; WordPress's wp-sitemap.xml would list empty posts and pages
add_filter('wp_sitemaps_enabled', '__return_false');

/* ---------------------------------------------------------------- router */

add_action('template_redirect', 'nymo_route', 0);

function nymo_route() {
	if (is_admin() || wp_doing_ajax() || (defined('REST_REQUEST') && REST_REQUEST)) {
		return;
	}
	$path = nymo_request_path();
	if ($path === null) {
		nymo_not_found();
	}
	$pages = get_template_directory() . '/pages';

	// /pricing/index.html -> /pricing/
	if (preg_match('~^(.*/)index\.html$~', $path, $m)) {
		nymo_redirect($m[1]);
	}
	// A page: /pricing/ -> pages/pricing/index.html
	if (substr($path, -1) === '/') {
		$file = $pages . $path . 'index.html';
		if (is_file($file)) {
			nymo_send_page($file, in_array($path, array('/404/', '/_not-found/'), true) ? 404 : 200);
		}
		nymo_not_found();
	}
	// /pricing -> /pricing/ (the site's addresses all end in a slash)
	if (is_file($pages . $path . '/index.html')) {
		nymo_redirect($path . '/');
	}
	$ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));
	// robots.txt, sitemap.xml and the .txt data the site fetches when moving between pages
	if (in_array($ext, array('txt', 'xml'), true)) {
		// The browser asks for __next.<segment>.__PAGE__.txt; the build writes __next.<segment>/__PAGE__.txt
		$data = is_file($pages . $path) ? $pages . $path : $pages . preg_replace('~\.__PAGE__\.txt$~', '/__PAGE__.txt', $path);
		if (is_file($data)) {
			nymo_send_file($data, $ext, in_array($path, array('/robots.txt', '/sitemap.xml'), true));
		}
	}
	// Photos and icons asked for at the site root (/logo.svg, /og.jpg, /images/...)
	$root = get_template_directory() . $path;
	if (in_array($ext, array('svg', 'png', 'jpg', 'jpeg', 'webp', 'avif', 'ico'), true) && is_file($root)
		&& (strpos($path, '/images/') === 0 || substr_count($path, '/') === 1)) {
		nymo_send_file($root, $ext, false);
	}
	if ($path === '/favicon.ico') {
		nymo_redirect('/icon.svg');
	}
	nymo_not_found();
}

/** The request path relative to the site, or null if it is not a safe path. */
function nymo_request_path() {
	$uri  = isset($_SERVER['REQUEST_URI']) ? wp_unslash($_SERVER['REQUEST_URI']) : '/';
	$path = rawurldecode((string) wp_parse_url($uri, PHP_URL_PATH));
	$home = untrailingslashit((string) wp_parse_url(home_url('/'), PHP_URL_PATH));
	if ($home !== '' && strpos($path, $home . '/') === 0) {
		$path = substr($path, strlen($home));
	}
	$path = '/' . ltrim($path, '/');
	if (strpos($path, '..') !== false || strpos($path, "\0") !== false || strpos($path, '\\') !== false
		|| !preg_match('~^/[A-Za-z0-9._/\-$]*$~', $path) || strpos($path, '//') !== false) {
		return null;
	}
	return $path;
}

function nymo_redirect($path) {
	$qs = isset($_SERVER['QUERY_STRING']) && $_SERVER['QUERY_STRING'] !== '' ? '?' . wp_unslash($_SERVER['QUERY_STRING']) : '';
	wp_safe_redirect(home_url($path) . $qs, 301);
	exit;
}

function nymo_not_found() {
	nymo_send_page(get_template_directory() . '/pages/404.html', 404);
}

function nymo_security_headers() {
	header('X-Content-Type-Options: nosniff');
	// SAMEORIGIN (not DENY) so the WordPress customiser can still preview the theme
	header('X-Frame-Options: SAMEORIGIN');
	header("Content-Security-Policy: frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'");
	header('Referrer-Policy: strict-origin-when-cross-origin');
	header('Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()');
	if (!get_option('blog_public')) {
		header('X-Robots-Tag: noindex, nofollow');
	}
}

/**
 * Swap the build's address for this site's, and respect "Discourage search engines".
 * The page data inside <script>self.__next_f.push(...)</script> is left exactly as built: it
 * stores text lengths, and changing the address there stops the page working. (Build the theme
 * with the live address, npm run build:wp -- --origin=https://..., and nothing needs swapping.)
 */
function nymo_localise($text, $is_html) {
	$origin = untrailingslashit(home_url());
	if ($origin !== NYMO_BUILD_ORIGIN) {
		if ($is_html) {
			$parts = preg_split('~(<script>self\.__next_f\.push\(.*?\)</script>)~s', $text, -1, PREG_SPLIT_DELIM_CAPTURE);
			foreach ($parts as $i => $part) {
				if ($i % 2 === 0) {
					$parts[$i] = str_replace(NYMO_BUILD_ORIGIN, $origin, $part);
				}
			}
			$text = implode('', $parts);
		} else {
			$text = str_replace(NYMO_BUILD_ORIGIN, $origin, $text);
		}
	}
	if ($is_html && !get_option('blog_public')) {
		$text = preg_replace('~<meta name="robots"[^>]*>~i', '', $text);
		$text = preg_replace('~<head>~i', '<head><meta name="robots" content="noindex, nofollow"/>', $text, 1);
	}
	return $text;
}

function nymo_send_page($file, $status) {
	if (!is_file($file)) {
		status_header(404);
		header('Content-Type: text/plain; charset=utf-8');
		echo 'Page not found. The theme files look incomplete: upload the theme zip again.';
		exit;
	}
	status_header($status);
	nocache_headers();
	header('Content-Type: text/html; charset=utf-8');
	nymo_security_headers();
	echo nymo_localise((string) file_get_contents($file), true); // phpcs:ignore WordPress.Security.EscapeOutput -- pre-built page
	exit;
}

function nymo_send_file($file, $ext, $localise) {
	$type = array_key_exists($ext, NYMO_TYPES) ? NYMO_TYPES[$ext] : 'application/octet-stream';
	if ($ext === 'txt' && !$localise) {
		$type = 'text/x-component'; // page data for client-side navigation
	}
	$mtime = filemtime($file);
	$etag  = '"' . md5($file . $mtime . filesize($file)) . '"';
	status_header(200);
	header('Content-Type: ' . $type);
	header('Cache-Control: ' . ($localise ? 'public, max-age=3600' : 'public, max-age=86400'));
	header('ETag: ' . $etag);
	nymo_security_headers();
	if (isset($_SERVER['HTTP_IF_NONE_MATCH']) && trim(wp_unslash($_SERVER['HTTP_IF_NONE_MATCH'])) === $etag) {
		status_header(304);
		exit;
	}
	if ($localise) {
		echo nymo_localise((string) file_get_contents($file), false); // phpcs:ignore WordPress.Security.EscapeOutput
	} else {
		header('Content-Length: ' . filesize($file));
		readfile($file);
	}
	exit;
}

/* ---------------------------------------------------------------- Book a Demo enquiries */

add_action('init', function () {
	register_post_type('nymo_enquiry', array(
		'labels'          => array(
			'name'          => 'Enquiries',
			'singular_name' => 'Enquiry',
			'all_items'     => 'All enquiries',
			'edit_item'     => 'Enquiry',
			'not_found'     => 'No enquiries yet',
		),
		'public'          => false,
		'show_ui'         => true,
		'show_in_menu'    => true,
		'show_in_rest'    => false,
		'menu_icon'       => 'dashicons-email-alt',
		'menu_position'   => 26,
		'supports'        => array('title', 'editor'),
		'capability_type' => 'post',
		'capabilities'    => array('create_posts' => 'do_not_allow'),
		'map_meta_cap'    => true,
	));
});

add_action('rest_api_init', function () {
	register_rest_route('nymo/v1', '/enquiry', array(
		'methods'             => 'POST',
		'callback'            => 'nymo_enquiry',
		'permission_callback' => '__return_true', // public form
	));
});

function nymo_enquiry(WP_REST_Request $request) {
	$p     = (array) $request->get_json_params();
	$field = function ($key, $max = 200) use ($p) {
		$v = isset($p[$key]) && is_scalar($p[$key]) ? (string) $p[$key] : '';
		return trim(sanitize_text_field(function_exists('mb_substr') ? mb_substr($v, 0, $max) : substr($v, 0, $max)));
	};
	$d = array(
		'name'     => $field('name', 120),
		'business' => $field('business', 160),
		'phone'    => $field('phone', 40),
		'email'    => sanitize_email($field('email', 160)),
		'intent'   => in_array($field('intent', 10), array('demo', 'quote', 'speak'), true) ? $field('intent', 10) : 'demo',
		'page'     => $field('source_page', 200),
		'button'   => $field('source_button', 80),
		'campaign' => $field('campaign', 300),
		'package'  => $field('package', 300),
	);
	// The same checks the form makes in the browser
	$c = nymo_check_contact($d['phone'], $field('email', 160));
	if (strlen($d['name']) < 2 || strlen($d['business']) < 2 || isset($c['errors'])) {
		return new WP_REST_Response(array('ok' => false, 'error' => 'invalid') + (isset($c['errors']) ? array('errors' => $c['errors']) : array()), 400);
	}
	$d['email'] = $c['email'];
	// Codes, when they are switched on: each needs the pass that nymo_verify_check() gave
	$phone_on = (bool) nymo_phone_ways();
	$email_on = $c['emailCode'];
	if (($phone_on && !nymo_pass_ok('phone', $c['phone'], $field('phone_pass', 100))) || ($email_on && !nymo_pass_ok('email', $c['email'], $field('email_pass', 100)))) {
		return new WP_REST_Response(array('ok' => false, 'error' => 'not_verified'), 403);
	}
	// At most 5 enquiries an hour from one address
	$ip   = isset($_SERVER['REMOTE_ADDR']) ? sanitize_text_field(wp_unslash($_SERVER['REMOTE_ADDR'])) : '';
	$key  = 'nymo_enq_' . md5($ip);
	$seen = (int) get_transient($key);
	if ($seen >= 5) {
		return new WP_REST_Response(array('ok' => false, 'error' => 'too_many'), 429);
	}
	set_transient($key, $seen + 1, HOUR_IN_SECONDS);

	$what  = array('demo' => 'Demo request', 'quote' => 'Quote request', 'speak' => 'Call-back request');
	$title = $what[$d['intent']] . ': ' . $d['name'] . ', ' . $d['business'];
	$lines = array(
		$what[$d['intent']] . ' from the NYMO Rehabilitation website',
		'',
		'Name: ' . $d['name'],
		'Business: ' . $d['business'],
		'Telephone: ' . $d['phone'] . ($phone_on ? ' (checked with a code)' : ' (not checked with a code)'),
		'Email: ' . $d['email'] . ($email_on ? ' (checked with a code)' : ' (not checked with a code)'),
		'',
		'Sent from page: ' . ($d['page'] !== '' ? $d['page'] : '(unknown)'),
		'Button: ' . ($d['button'] !== '' ? $d['button'] : 'Direct'),
	);
	if ($d['package'] !== '') {
		$lines[] = 'Package chosen: ' . $d['package'];
	}
	if ($d['campaign'] !== '') {
		$lines[] = 'Campaign: ' . $d['campaign'];
	}
	$body = implode("\n", $lines);

	// Keep a copy in wp-admin (Enquiries), so nothing is lost if an email does not arrive
	$saved = wp_insert_post(array(
		'post_type'    => 'nymo_enquiry',
		'post_status'  => 'private',
		'post_title'   => $title,
		'post_content' => $body, // plain text, already sanitised field by field
	), true);

	// Add it to the sales sheet. A failure never stops the visitor: the copy above and the email still have it
	$sheet = nymo_send_lead($d, $c['phone'], $phone_on, $email_on);
	if ($sheet !== '') {
		$body .= "\n\n" . $sheet;
		if (!is_wp_error($saved)) {
			wp_update_post(array('ID' => $saved, 'post_content' => $body));
		}
	}

	$to   = get_option('nymo_enquiry_email');
	$to   = is_email($to) ? $to : get_option('admin_email');
	$name = preg_replace('~[\r\n"<>]~', '', $d['name']);
	$sent = wp_mail($to, 'NYMO Rehabilitation: ' . $title, $body, array('Reply-To: ' . $name . ' <' . $d['email'] . '>'));

	if (is_wp_error($saved) && !$sent) {
		return new WP_REST_Response(array('ok' => false, 'error' => 'not_sent'), 500);
	}
	return new WP_REST_Response(array('ok' => true), 200);
}

/** Where enquiries are sent for the sales sheet ('' = nowhere) */
function nymo_webhook() {
	$url = get_option('nymo_webhook', null);
	$url = $url === null ? NYMO_BUILD_WEBHOOK : (string) $url;
	return strpos($url, 'https://') === 0 ? $url : '';
}

/**
 * Sends an enquiry to the sales sheet through its webhook, as NYMO's other websites do: a
 * form-encoded POST with the sheet's own field names. Same as lib/server/lead.ts in the Next.js
 * project (change both together). Returns '' when sent or switched off, or what went wrong.
 */
function nymo_send_lead($d, $e164, $phone_on, $email_on) {
	$url = nymo_webhook();
	if ($url === '') {
		return '';
	}
	// A cell starting with = + - or @ would run as a formula in the sheet
	$text = function ($v) {
		return preg_replace('~^[\s=+\-@]+~', '', $v);
	};
	$n     = '0' . substr($e164, 3);
	$at    = strpos($n, '07') === 0 ? 5 : 4; // the space stops the sheet dropping the first 0
	$yes   = function ($v) {
		return $v ? 'checked with a code' : 'not checked with a code';
	};
	$what  = array('demo' => 'Demo request', 'quote' => 'Quote request', 'speak' => 'Call-back request');
	$notes = array_filter(array(
		$what[$d['intent']],
		$d['package'] !== '' ? 'Plan: ' . $d['package'] : '',
		'Page: ' . ($d['page'] !== '' ? $d['page'] : 'unknown'),
		'Button: ' . ($d['button'] !== '' ? $d['button'] : 'Direct'),
		$d['campaign'] !== '' ? 'Campaign: ' . $d['campaign'] : '',
		'Phone ' . $yes($phone_on) . ', email ' . $yes($email_on),
	));
	$r = wp_safe_remote_post($url, array(
		'timeout'     => 12,
		'redirection' => 0,
		'body'        => array(
			'name'         => $text($d['name']),
			'email'        => (preg_match('~^[=+\-@]~', $d['email']) ? "'" : '') . $d['email'],
			'phone'        => substr($n, 0, $at) . ' ' . substr($n, $at),
			'businessName' => $text($d['business']),
			'notes'        => implode(' | ', $notes),
			'leadSource'   => 'Nymo Rehabilitation',
		),
	));
	$code = is_wp_error($r) ? 0 : (int) wp_remote_retrieve_response_code($r);
	if ($code >= 200 && $code < 300) {
		return '';
	}
	error_log('NYMO enquiry: the sales sheet webhook failed (HTTP ' . $code . ')');
	return 'NOT added to the sales sheet (' . ($code ? 'the webhook answered ' . $code : 'the webhook could not be reached') . '). Please add it by hand.';
}

/* ---------------------------------------------------------------- settings and checks */

// Settings > General: where Book a Demo enquiries are emailed
add_action('admin_init', function () {
	register_setting('general', 'nymo_enquiry_email', array('type' => 'string', 'sanitize_callback' => 'sanitize_email', 'default' => ''));
	add_settings_field('nymo_enquiry_email', 'Book a Demo enquiries go to', function () {
		printf(
			'<input type="email" name="nymo_enquiry_email" id="nymo_enquiry_email" value="%s" class="regular-text" placeholder="%s" /><p class="description">%s</p>',
			esc_attr(get_option('nymo_enquiry_email')),
			esc_attr(get_option('admin_email')),
			esc_html__('Email address for NYMO Rehabilitation demo, quote and call-back requests. Empty: the administration email address above. Every enquiry is also kept under Enquiries.', 'nymo-rehabilitation')
		);
	}, 'general', 'default', array('label_for' => 'nymo_enquiry_email'));
	// The webhook that adds each enquiry to the sales sheet
	register_setting('general', 'nymo_webhook', array('type' => 'string', 'sanitize_callback' => function ($v) {
		$v = trim((string) $v);
		if ($v === '' || (strpos($v, 'https://') === 0 && wp_http_validate_url($v))) {
			return esc_url_raw($v);
		}
		add_settings_error('nymo_webhook', 'nymo_webhook', 'Sales sheet webhook not saved: it must be a full address starting with https://');
		return nymo_webhook();
	}));
	add_settings_field('nymo_webhook', 'Sales sheet webhook', function () {
		printf(
			'<input type="url" name="nymo_webhook" id="nymo_webhook" value="%s" class="large-text code" autocomplete="off" /><p class="description">%s</p>',
			esc_attr(nymo_webhook()),
			esc_html__('Each enquiry is also sent here, which adds it to the sheet. Keep this address private: anyone who has it can write to the sheet. Empty: enquiries are only emailed and kept under Enquiries.', 'nymo-rehabilitation')
		);
	}, 'general', 'default', array('label_for' => 'nymo_webhook'));
});

// Tell the administrator about anything that stops the site working
add_action('admin_notices', function () {
	if (!current_user_can('switch_themes')) {
		return;
	}
	$problems = array();
	if (get_option('permalink_structure') === '') {
		$problems[] = 'Settings &gt; Permalinks is set to <b>Plain</b>. Choose <b>Post name</b>, or the site&rsquo;s pages (such as /pricing/) will not open.';
	}
	if (untrailingslashit((string) wp_parse_url(home_url('/'), PHP_URL_PATH)) !== '') {
		$problems[] = 'WordPress is installed in a sub-folder. This theme needs WordPress at the root of the domain.';
	}
	if (get_template() !== NYMO_THEME_SLUG) {
		$problems[] = 'The theme folder is called <code>' . esc_html(get_template()) . '</code>. It must be <code>' . NYMO_THEME_SLUG . '</code> for the styles and scripts to load: upload the zip again without renaming it.';
	}
	if (!is_file(get_template_directory() . '/pages/index.html')) {
		$problems[] = 'The theme&rsquo;s page files are missing. Upload the theme zip again.';
	}
	foreach ($problems as $msg) {
		echo '<div class="notice notice-error"><p><b>NYMO Rehabilitation:</b> ' . wp_kses_post($msg) . '</p></div>';
	}
});
