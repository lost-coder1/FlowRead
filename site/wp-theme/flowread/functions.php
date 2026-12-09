<?php
/**
 * FlowRead theme functions.
 *
 * Why so little: the brand lives in /flowread-tokens.css at the site root,
 * which the hand-built pages also import (Claude.md §28.4). This file's main
 * job is to load that file *before* the theme stylesheet, so a token change
 * reaches the blog and the landing page in one edit.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function flowread_setup() {
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'automatic-feed-links' );
	add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script' ) );
	add_theme_support( 'responsive-embeds' );
	register_nav_menus( array( 'primary' => __( 'Primary', 'flowread' ) ) );
}
add_action( 'after_setup_theme', 'flowread_setup' );

/**
 * URL of the document root, which is NOT the WordPress root.
 *
 * WordPress lives in /blog, so home_url() is https://host/blog and a
 * root-relative src passed to wp_enqueue_style() is resolved against it —
 * which silently published /blog/flowread-tokens.css, a 404, and left every
 * token undefined. Derive scheme+host from home_url() instead of hardcoding
 * the domain, so a staging host or a domain change needs no edit here.
 */
function flowread_site_root_url() {
	$parts = wp_parse_url( home_url( '/' ) );
	$scheme = isset( $parts['scheme'] ) ? $parts['scheme'] : 'https';
	$host   = isset( $parts['host'] ) ? $parts['host'] : '';
	$port   = isset( $parts['port'] ) ? ':' . $parts['port'] : '';

	return $host ? $scheme . '://' . $host . $port : '';
}

function flowread_styles() {
	// The tokens file sits at the document root, beside the hand-built pages it
	// is shared with (Claude.md §28.4), not inside the WordPress install.
	wp_enqueue_style( 'flowread-tokens', flowread_site_root_url() . '/flowread-tokens.css', array(), '1.0.0' );
	// The site's shared chrome — header, footer, buttons, cards, section rhythm —
	// is /css/site.css, the same file the hand-built pages load. The blog used to
	// restate all of it in style.css, which is how /blog drifted into looking like
	// a different site: a change to the header had to be made twice and was made
	// once. style.css now carries only what is specific to a blog.
	wp_enqueue_style( 'flowread-site', flowread_site_root_url() . '/css/site.css', array( 'flowread-tokens' ), '1.0.0' );
	wp_enqueue_style( 'flowread-theme', get_stylesheet_uri(), array( 'flowread-site' ), '1.0.0' );
}
add_action( 'wp_enqueue_scripts', 'flowread_styles' );

/** No emoji script, no oEmbed discovery: nothing third-party is fetched to render a post. */
remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
remove_action( 'wp_print_styles', 'print_emoji_styles' );
remove_action( 'wp_head', 'wp_generator' );

function flowread_excerpt_more() {
	return '…';
}
add_filter( 'excerpt_more', 'flowread_excerpt_more' );

/** The site-root pages are plain HTML, so the blog's own nav is written by hand
 *  when no menu has been assigned — one less thing to configure before launch. */
function flowread_fallback_nav() {
	?>
	<nav class="nav" aria-label="<?php esc_attr_e( 'Main', 'flowread' ); ?>">
		<a href="/#how"><?php esc_html_e( 'How it works', 'flowread' ); ?></a>
		<a href="/#reading"><?php esc_html_e( 'Reading', 'flowread' ); ?></a>
		<a href="/#pricing"><?php esc_html_e( 'Pricing', 'flowread' ); ?></a>
		<a href="/tools/"><?php esc_html_e( 'Tools', 'flowread' ); ?></a>
		<a href="/blog/" aria-current="page"><?php esc_html_e( 'Blog', 'flowread' ); ?></a>
	</nav>
	<?php
}
