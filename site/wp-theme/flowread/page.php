<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();
?>
<?php while ( have_posts() ) : the_post(); ?>
	<article <?php post_class( 'content' ); ?>>
		<header class="entry-header"><h1><?php the_title(); ?></h1></header>
		<div class="entry-content"><?php the_content(); ?></div>
	</article>
<?php endwhile; ?>
<?php get_footer(); ?>
