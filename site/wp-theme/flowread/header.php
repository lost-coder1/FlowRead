<?php if ( ! defined( 'ABSPATH' ) ) { exit; } ?>
<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>document.documentElement.className += ' js';</script>
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip" href="#main"><?php esc_html_e( 'Skip to content', 'flowread' ); ?></a>

<header class="site-head">
	<div class="wrap bar">
		<?php
		// The mark is a root-relative path, not home_url(): WordPress lives in
		// /blog, so home_url() would point at /blog/assets. An href in markup
		// resolves against the document root, which is where the image is.
		?>
		<a class="brand brand-mark" href="<?php echo esc_url( flowread_site_root_url() . '/' ); ?>">
			<img src="/assets/img/icon.webp" srcset="/assets/img/icon.webp 1x, /assets/img/icon@2x.webp 2x"
			     width="30" height="30" alt="">
			<span class="wm">Flow<span>Read</span></span>
		</a>
		<button class="nav-burger" type="button" aria-label="<?php esc_attr_e( 'Menu', 'flowread' ); ?>"
		        aria-expanded="false" aria-controls="site-nav"><i></i><i></i><i></i></button>
		<?php
		if ( has_nav_menu( 'primary' ) ) {
			wp_nav_menu(
				array(
					'theme_location' => 'primary',
					'container'      => 'nav',
					'container_class'=> 'nav',
					'container_id'   => 'site-nav',
					'menu_class'     => 'nav-list',
					'depth'          => 1,
				)
			);
		} else {
			flowread_fallback_nav();
		}
		?>
		<a class="btn btn-primary nav-cta" href="https://play.google.com/store/apps/details?id=com.flowread.app"><?php esc_html_e( 'Get the app', 'flowread' ); ?></a>
	</div>
</header>

<main id="main">
	<div class="wrap">
