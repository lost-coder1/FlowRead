<?php if ( ! defined( 'ABSPATH' ) ) { exit; } ?>
<form role="search" method="get" class="search-form" action="<?php echo esc_url( home_url( '/' ) ); ?>">
	<label class="skip" for="s"><?php esc_html_e( 'Search', 'flowread' ); ?></label>
	<input type="search" id="s" name="s" value="<?php echo esc_attr( get_search_query() ); ?>" placeholder="<?php esc_attr_e( 'Search the blog', 'flowread' ); ?>">
	<button class="btn" type="submit"><?php esc_html_e( 'Search', 'flowread' ); ?></button>
</form>
