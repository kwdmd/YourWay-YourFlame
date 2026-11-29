const cover = document.querySelector(".campaign-cover");
const topLink = document.querySelector(".to-top");

const coverObserver = new IntersectionObserver(([entry]) => {
  topLink.hidden = entry.isIntersecting || entry.boundingClientRect.top > 0;
});
coverObserver.observe(cover);
