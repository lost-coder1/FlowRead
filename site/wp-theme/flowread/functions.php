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

/**
 * A cache-busting version for a shared asset, taken from the file's own mtime.
 *
 * Every enqueue below used to carry a hand-written '1.0.0' that nobody
 * remembered to change, so /blog kept serving each returning visitor the
 * stylesheet their browser had cached weeks earlier. A server-side cache purge
 * cannot reach that, and the failure is not a blank page: the blog rendered
 * today's markup with an older site.css, which is how a rebuilt header arrived
 * there half-applied while every hand-built page was correct. An mtime cannot
 * be forgotten, and the static pages' own `?v=` is the same idea written by
 * hand because they have no PHP to ask.
 */
function flowread_asset_ver( $root_relative, $fallback = '20261216' ) {
	// ABSPATH is the WordPress root (.../public_html/blog/); the shared assets
	// sit one level up, at the document root the static pages are served from.
	$path = dirname( untrailingslashit( ABSPATH ) ) . $root_relative;

	return file_exists( $path ) ? (string) filemtime( $path ) : $fallback;
}

function flowread_styles() {
	// The tokens file sits at the document root, beside the hand-built pages it
	// is shared with (Claude.md §28.4), not inside the WordPress install.
	wp_enqueue_style( 'flowread-tokens', flowread_site_root_url() . '/flowread-tokens.css', array(), flowread_asset_ver( '/flowread-tokens.css' ) );
	// The site's shared chrome — header, footer, buttons, cards, section rhythm —
	// is /css/site.css, the same file the hand-built pages load. The blog used to
	// restate all of it in style.css, which is how /blog drifted into looking like
	// a different site: a change to the header had to be made twice and was made
	// once. style.css now carries only what is specific to a blog.
	wp_enqueue_style( 'flowread-site', flowread_site_root_url() . '/css/site.css', array( 'flowread-tokens' ), flowread_asset_ver( '/css/site.css' ) );
	wp_enqueue_style( 'flowread-theme', get_stylesheet_uri(), array( 'flowread-site' ), (string) filemtime( get_stylesheet_directory() . '/style.css' ) );

	// The header menu, the same file the static pages load, from the site root
	// rather than the theme — one copy, so /blog's header behaves like every
	// other page's.
	wp_enqueue_script( 'flowread-site-js', flowread_site_root_url() . '/js/site.js', array(), flowread_asset_ver( '/js/site.js' ), true );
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
	<nav class="nav" id="site-nav" aria-label="<?php esc_attr_e( 'Main', 'flowread' ); ?>">
		<a href="/#how"><?php esc_html_e( 'How it works', 'flowread' ); ?></a>
		<a href="/#reading"><?php esc_html_e( 'Reading', 'flowread' ); ?></a>
		<a href="/#pricing"><?php esc_html_e( 'Pricing', 'flowread' ); ?></a>
		<a href="/tools/"><?php esc_html_e( 'Tools', 'flowread' ); ?></a>
		<a href="/read/"><?php esc_html_e( 'Web reader', 'flowread' ); ?></a>
		<a href="/blog/" aria-current="page"><?php esc_html_e( 'Blog', 'flowread' ); ?></a>
	</nav>
	<?php
}

/** WordPress emits a canonical tag but no meta description, and no Open Graph
 *  tags at all. Both matter for the one thing /blog exists to do: be found, and
 *  look like itself when a link is pasted somewhere. This is deliberately a
 *  dozen lines in the theme rather than an SEO plugin — §28.4 keeps the plugin
 *  set minimal because WordPress is the only attack surface this project has.
 *
 *  The description is the post's own excerpt, never an auto-generated one: a
 *  truncated first paragraph reads as a machine wrote it, and a post without a
 *  hand-written excerpt is better off with no tag than a bad one (§1.5). */
function flowread_head_meta() {
	/* AIOSEO was installed by the owner (2026-12-28) and writes these same
	   tags. Two descriptions and two og:title tags on one page leave the
	   choice to whoever scrapes it, so the theme stands down while it is
	   active and takes over again if it is ever removed. */
	if ( defined( 'AIOSEO_VERSION' ) || function_exists( 'aioseo' ) ) {
		return;
	}

	$desc  = '';
	$title = '';
	$url   = '';

	if ( is_singular() ) {
		$post  = get_queried_object();
		$desc  = trim( (string) $post->post_excerpt );
		$title = get_the_title( $post );
		$url   = get_permalink( $post );
	} elseif ( is_home() || is_front_page() ) {
		$desc  = trim( (string) get_bloginfo( 'description' ) );
		$title = get_bloginfo( 'name' );
		$url   = home_url( '/' );
	}

	if ( '' === $desc ) {
		return;
	}

	printf( '<meta name="description" content="%s">' . "\n", esc_attr( $desc ) );
	printf( '<meta property="og:type" content="%s">' . "\n", is_singular() ? 'article' : 'website' );
	printf( '<meta property="og:title" content="%s">' . "\n", esc_attr( $title ) );
	printf( '<meta property="og:description" content="%s">' . "\n", esc_attr( $desc ) );
	printf( '<meta property="og:url" content="%s">' . "\n", esc_url( $url ) );
	printf( '<meta property="og:site_name" content="%s">' . "\n", esc_attr( get_bloginfo( 'name' ) ) );
	printf( '<meta name="twitter:card" content="summary">' . "\n" );
}
add_action( 'wp_head', 'flowread_head_meta', 1 );
