<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();
?>

<?php if ( is_home() && ! is_paged() ) : ?>
	<header class="entry-header content">
		<p class="eyebrow"><?php esc_html_e( 'Reading, habits and attention', 'flowread' ); ?></p>
		<h1><?php bloginfo( 'name' ); ?></h1>
		<?php if ( get_bloginfo( 'description' ) ) : ?>
			<p class="muted"><?php bloginfo( 'description' ); ?></p>
		<?php endif; ?>
	</header>
<?php elseif ( is_archive() || is_search() ) : ?>
	<header class="entry-header content">
		<p class="eyebrow"><?php is_search() ? esc_html_e( 'Search', 'flowread' ) : esc_html_e( 'Archive', 'flowread' ); ?></p>
		<h1><?php echo is_search() ? esc_html( get_search_query() ) : wp_kses_post( get_the_archive_title() ); ?></h1>
	</header>
<?php endif; ?>

<?php if ( have_posts() ) : ?>
	<div class="post-list">
		<?php while ( have_posts() ) : the_post(); ?>
			<article <?php post_class( 'post-card' ); ?>>
				<h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
				<p class="meta"><?php echo esc_html( get_the_date() ); ?></p>
				<p class="muted"><?php echo esc_html( get_the_excerpt() ); ?></p>
			</article>
		<?php endwhile; ?>
	</div>

	<?php
	echo '<div class="pagination">';
	echo wp_kses_post(
		paginate_links(
			array(
				'prev_text' => __( '← Newer', 'flowread' ),
				'next_text' => __( 'Older →', 'flowread' ),
			)
		)
	);
	echo '</div>';
	?>
<?php else : ?>
	<div class="content">
		<h1><?php esc_html_e( 'Nothing here yet', 'flowread' ); ?></h1>
		<p class="muted"><?php esc_html_e( 'No posts have been published. There is nothing wrong with the site.', 'flowread' ); ?></p>
		<div class="btn-row">
			<a class="btn btn-primary" href="/"><?php esc_html_e( 'Start page', 'flowread' ); ?></a>
			<a class="btn" href="/tools/"><?php esc_html_e( 'Tools', 'flowread' ); ?></a>
		</div>
	</div>
<?php endif; ?>

<?php get_footer(); ?>
