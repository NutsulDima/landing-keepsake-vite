import autoprefixer from 'autoprefixer';

// Vite picks this file up automatically for every CSS/SCSS file (dev and build).
// Target browsers come from .browserslistrc.
export default {
  plugins: [autoprefixer()],
};
