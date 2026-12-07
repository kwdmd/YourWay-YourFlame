const cover = document.querySelector(".campaign-cover");
const topLink = document.querySelector(".to-top");

const coverObserver = new IntersectionObserver(([entry]) => {
  topLink.hidden = entry.isIntersecting || entry.boundingClientRect.top > 0;
});
coverObserver.observe(cover);

const bis = document.querySelector(".bis-sequence");
const stage = bis.querySelector(".bis-stage");
const boards = [...stage.querySelectorAll(".bis-panel")];
let pinned = false;
let active = -1;

function showBisBoard() {
  if (!pinned) return;
  const travel = bis.offsetHeight - stage.offsetHeight;
  const next = -bis.getBoundingClientRect().top >= travel / 2 ? 1 : 0;
  if (next === active) return;
  active = next;
  boards.forEach((board, index) => { board.inert = index !== active; });
}

function fitBisBoards() {
  const tallest = Math.max(...boards.map(board => board.offsetHeight));
  pinned = tallest + 40 <= document.documentElement.clientHeight;
  bis.toggleAttribute("data-pinned", pinned);
  if (pinned) {
    showBisBoard();
  } else {
    active = -1;
    boards.forEach(board => { board.inert = false; });
  }
}

if ("ResizeObserver" in window) {
  const boardObserver = new ResizeObserver(fitBisBoards);
  boards.forEach(board => boardObserver.observe(board));
  window.addEventListener("resize", fitBisBoards);
  window.addEventListener("pageshow", fitBisBoards);
  window.addEventListener("scroll", showBisBoard, { passive: true });
  fitBisBoards();
}

const reelObserver = new IntersectionObserver(entries => {
  for (const { target: video, isIntersecting } of entries) {
    if (isIntersecting) {
      video.play().catch(() => {
        // The poster stays visible if the browser blocks inline playback.
      });
    } else {
      video.pause();
    }
  }
});

document.querySelectorAll(".reel-video").forEach(video => reelObserver.observe(video));
