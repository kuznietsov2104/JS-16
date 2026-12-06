const { exec } = require("child_process");
const { src, dest, watch, series, parallel } = require("gulp");
const sass = require("gulp-sass")(require("sass"));
const browserSync = require("browser-sync").create();
const autoprefixer = require("autoprefixer");
const cleanCSS = require("gulp-clean-css");
const postcss = require("gulp-postcss");
const prettier = require("prettier");
const rename = require("gulp-rename");

const formatCSS = () => {
  return src("src/scss/style.scss")
    .pipe(sass().on("error", sass.logError))
    .pipe(postcss([autoprefixer()]))
    .pipe(dest("dist/css"))
    .pipe(browserSync.stream());
};

const minifyCSS = () => {
  return src("dist/css/style.css")
    .pipe(cleanCSS())
    .pipe(rename("style.min.css"))
    .pipe(dest("dist/css"));
};

const copyHTML = () => {
  return src("src/*.html").pipe(dest("dist"));
};

const copyJS = () => {
  return src("src/js/**/*.js").pipe(dest("dist/js"));
};

const copyImages = () => {
  return src("src/images/**/*", { allowEmpty: true }).pipe(dest("dist/images"));
};

const serve = () => {
  browserSync.init({
    server: {
      baseDir: "./dist",
    },
    port: 3000,
    notify: false,
  });

  watch("src/scss/**/*.scss", formatCSS);
  watch("src/*.html", series(copyHTML, reload));
  watch("src/js/**/*.js", series(copyJS, reload));
  watch("src/images/**/*", series(copyImages, reload));
};

function reload(done) {
  browserSync.reload();
  done();
}

const formatCode = (done) => {
  exec(
    'npx prettier --write "src/**/*.{html,scss,js}" "dist/css/style.css"',
    (error, stdout) => {
      process.stdout.write(stdout);

      if (error) {
        done(error);
        return;
      }

      done();
    },
  );
};

const build = series(
  parallel(formatCSS, copyHTML, copyJS, copyImages),
  formatCode,
  minifyCSS,
);

exports.styles = formatCSS;
exports.format = formatCode;
exports.build = build;
exports.serve = series(build, serve);
exports.default = exports.serve;
