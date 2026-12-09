<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();
?>
<div class="content">
	<h1><?php esc_html_e( 'That page is not here', 'flowread' ); ?></h1>
	<p class="muted"><?php esc_html_e( 'The link is wrong or the post has moved.', 'flowread' ); ?></p>
	<div class="btn-row">
		<a class="btn btn-primary" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Blog home', 'flowread' ); ?></a>
		<a class="btn" href="/"><?php esc_html_e( 'Start page', 'flowread' ); ?></a>
	</div>
	<div style="margin-top:var(--space-4)"><?php get_search_form(); ?></div>
</div>
<?php get_footer(); ?>
