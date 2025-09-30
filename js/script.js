/*--------------------
Get Mouse
--------------------*/
let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, dir: '' };
let clicked = false;

// ❌ Removed require('cors') + app.use(cors()) → backend only, not for browser

const getMouse = (e) => {
  const x = e.clientX || e.pageX || (e.touches?.[0]?.pageX) || window.innerWidth / 2;
  const y = e.clientY || e.pageY || (e.touches?.[0]?.pageY) || window.innerHeight / 2;

  mouse = {
    x,
    y,
    dir: (mouse.x > x) ? 'left' : 'right'
  };
};

['mousemove', 'touchstart', 'touchmove'].forEach(ev => {
  window.addEventListener(ev, getMouse);
});

window.addEventListener('mousedown', () => {
  clicked = true; // ❌ removed preventDefault (blocks selection)
});
window.addEventListener('mouseup', () => {
  clicked = false;
});


/*--------------------
Ghost Follow
--------------------*/
class GhostFollow {
  constructor (options) {
    Object.assign(this, options);

    this.el = document.querySelector('#ghost');
    this.mouth = document.querySelector('.ghost__mouth');
    this.eyes = document.querySelector('.ghost__eyes');

    if (!this.el || !this.mouth || !this.eyes) {
      console.error("Ghost elements not found in DOM");
      return;
    }

    this.pos = { x: 0, y: 0 };
  }

  follow() {
    this.distX = mouse.x - this.pos.x;
    this.distY = mouse.y - this.pos.y;

    this.velX = this.distX / 8;
    this.velY = this.distY / 8;

    this.pos.x += this.distX / 10;
    this.pos.y += this.distY / 10;

    this.skewX = map(this.velX, 0, 100, 0, -50);
    this.scaleY = map(this.velY, 0, 100, 1, 2.0);
    this.scaleEyeX = map(Math.abs(this.velX), 0, 100, 1, 1.2);
    this.scaleEyeY = map(Math.abs(this.velX * 2), 0, 100, 1, 0.1);
    this.scaleMouth = Math.min(
      Math.max(
        map(Math.abs(this.velX * 1.5), 0, 100, 0, 10),
        map(Math.abs(this.velY * 1.2), 0, 100, 0, 5)
      ),
      2
    );

    if (clicked) {
      this.scaleEyeY = 0.4;
      this.scaleMouth = -this.scaleMouth; // keep flip effect
    }

    this.el.style.transform =
      `translate(${this.pos.x}px, ${this.pos.y}px) scale(.7) skew(${this.skewX}deg) rotate(${-this.skewX}deg) scaleY(${this.scaleY})`;
    this.eyes.style.transform =
      `translateX(-50%) scale(${this.scaleEyeX}, ${this.scaleEyeY})`;
    this.mouth.style.transform =
      `translate(${(-this.skewX * .5 - 10)}px) scale(${this.scaleMouth})`;
  }
}


/*--------------------
Map
--------------------*/
function map (num, in_min, in_max, out_min, out_max) {
  return (num - in_min) * (out_max - out_min) / (in_max - in_min) + out_min;
}


/*--------------------
Init
--------------------*/
const cursor = new GhostFollow();


/*--------------------
Render
--------------------*/
const render = () => {
  requestAnimationFrame(render);
  if (cursor.el) { // only run if ghost exists
    cursor.follow();
  }
};
render();
