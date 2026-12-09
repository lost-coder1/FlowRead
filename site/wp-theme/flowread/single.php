<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();
?>
<?php while ( have_posts() ) : the_post(); ?>
	<article <?php post_class( 'content' ); ?>>
		<header class="entry-header">
			<p class="meta"><?php echo esc_html( get_the_date() ); ?></p>
			<h1><?php the_title(); ?></h1>
		</header>
		<div class="entry-content"><?php the_content(); ?></div>
	</article>

	<div class="content app-strip">
		<p><strong><?php esc_html_e( 'FlowRead nudges you to read before you open the feed.', 'flowread' ); ?></strong></p>
		<p class="small muted"><?php esc_html_e( 'Free, with 150 books included. Android.', 'flowread' ); ?></p>
		<div class="btn-row">
			<a class="btn btn-primary" href="https://play.google.com/store/apps/details?id=com.flowread.app"><?php esc_html_e( 'Get it on Google Play', 'flowread' ); ?></a>
			<a class="btn" href="/tools/scroll-to-books/"><?php esc_html_e( 'See what your scrolling is worth', 'flowread' ); ?></a>
		</div>
	</div>

	<nav class="content btn-row" style="margin-top:var(--space-4)" aria-label="<?php esc_attr_e( 'More posts', 'flowread' ); ?>">
		<?php previous_post_link( '%link', '← %title' ); ?>
		<?php next_post_link( '%link', '%title →' ); ?>
	</nav>
<?php endwhile; ?>
<?php get_footer(); ?>
