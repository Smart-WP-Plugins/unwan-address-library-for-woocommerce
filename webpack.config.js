const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );
const CopyWebpackPlugin = require( 'copy-webpack-plugin' );

// The dependency extractor bundled with @wordpress/scripts. It externalizes
// react/jsx-runtime to WordPress's react-jsx-runtime script (WordPress 6.6+);
// @woocommerce/dependency-extraction-webpack-plugin 3.x wraps an older
// extractor that inlined it, which Plugin Check reports as an error because
// that copy breaks once WordPress moves to React 19.
const DependencyExtractionWebpackPlugin = defaultConfig.plugins.find(
	( plugin ) =>
		plugin.constructor.name === 'DependencyExtractionWebpackPlugin'
).constructor;

// The WooCommerce packages Unwan imports: global and script handle of each.
const WOOCOMMERCE_PACKAGES = {
	'@woocommerce/block-data': [ 'wcBlocksData', 'wc-blocks-data-store' ],
	'@woocommerce/blocks-checkout': [ 'blocksCheckout', 'wc-blocks-checkout' ],
	'@woocommerce/settings': [ 'wcSettings', 'wc-settings' ],
};

module.exports = {
	...defaultConfig,
	entry: {
		'unwan-address-picker': './src/unwan-address-picker.js',
		'blocks/editor': './src/blocks/editor.js',
		'blocks/frontend': './src/blocks/frontend.js',
	},
	plugins: [
		...defaultConfig.plugins.filter(
			( plugin ) =>
				plugin.constructor.name !== 'DependencyExtractionWebpackPlugin'
		),
		new DependencyExtractionWebpackPlugin( {
			requestToExternal: ( request ) =>
				WOOCOMMERCE_PACKAGES[ request ]
					? [ 'wc', WOOCOMMERCE_PACKAGES[ request ][ 0 ] ]
					: undefined,
			requestToHandle: ( request ) =>
				WOOCOMMERCE_PACKAGES[ request ]
					? WOOCOMMERCE_PACKAGES[ request ][ 1 ]
					: undefined,
		} ),
		new CopyWebpackPlugin( {
			patterns: [
				{
					from: 'src/blocks/billing/block.json',
					to: 'blocks/billing/block.json',
				},
				{
					from: 'src/blocks/shipping/block.json',
					to: 'blocks/shipping/block.json',
				},
			],
		} ),
	],
};
