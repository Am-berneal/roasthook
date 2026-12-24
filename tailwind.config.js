/** @type {import('tailwindcss').Config} */
export default {
	content: ['./index.html', './src/**/*.{js,jsx}'],
	darkMode: 'class',
	theme: {
		extend: {
			colors: {
				primary: '#ff6b35',
				'on-primary': '#0d1117',
				'roast-orange': '#ff6b35',
				'on-roast-orange': '#0d1117',
				'hook-green': '#63BD87',
				'on-hook-green': '#0d1117',
				success: '#3fb950',
				'on-success': '#0d1117',
				surface: '#0d1117',
				'on-surface': '#EEF0F9',
				'surface-container': '#181C22',
				'on-surface-container': '#EEF0F9',
				'surface-container-high': '#2D3137',
				'on-surface-variant': '#A8ABB4',
				'muted-text': '#8D9199',
				'border-subtle': '#2D3137',
				'border-focus': '#ff6b35'
			},
			borderRadius: { sm: '4px', DEFAULT: '6px', md: '8px', lg: '12px', full: '9999px' },
			spacing: {
				'gutter-xs': '4px',
				'gutter-sm': '8px',
				'gutter-md': '12px',
				'gutter-lg': '16px',
				'gutter-xl': '24px',
				section: '32px',
				'page-margin': '24px'
			},
			fontFamily: {
				display: ['"Mulish"', 'sans-serif'],
				headline: ['"Mulish"', 'sans-serif'],
				body: ['"Instrument Sans"', 'sans-serif'],
				mono: ['"Spline Sans Mono"', 'monospace'],
				label: ['"Spline Sans Mono"', 'sans-serif']
			},
			fontSize: {
				'display-lg': ['48px', { lineHeight: '56px', letterSpacing: '-1px', fontWeight: '800' }],
				'display-lg-mobile': [
					'32px',
					{ lineHeight: '40px', letterSpacing: '-0.5px', fontWeight: '800' }
				],
				'headline-md': ['24px', { lineHeight: '32px', letterSpacing: '-0.25px', fontWeight: '700' }],
				'body-lg': ['16px', { lineHeight: '26px', letterSpacing: '0px', fontWeight: '400' }],
				'body-md': ['15px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '400' }],
				'mono-md': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '400' }],
				'mono-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.2px', fontWeight: '500' }],
				'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '600' }],
				'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.2px', fontWeight: '500' }]
			},
			transitionDuration: { 'state-change': '120ms', 'surface-enter': '200ms' }
		}
	},
	plugins: []
};
