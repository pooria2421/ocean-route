export class Controls {
  constructor() {
    this.keys = {};
    this.touch = {};

    window.addEventListener('keydown', (event) => {
      const key = event.key.toLowerCase();
      this.keys[key] = true;

      if ([
        'arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' '
      ].includes(key)) {
        event.preventDefault();
      }
    });

    window.addEventListener('keyup', (event) => {
      this.keys[event.key.toLowerCase()] = false;
    });

    this.bindTouch('left', 'a');
    this.bindTouch('right', 'd');
  }

  bindTouch(id, key) {
    const button = document.getElementById(id);

    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.touch[key] = true;
    });

    ['pointerup', 'pointerleave', 'pointercancel'].forEach((name) => {
      button.addEventListener(name, () => {
        this.touch[key] = false;
      });
    });
  }

  get left() {
    return this.keys.a || this.keys.arrowleft || this.touch.a;
  }

  get right() {
    return this.keys.d || this.keys.arrowright || this.touch.d;
  }

  get forward() {
    return this.keys.w || this.keys.arrowup;
  }

  get backward() {
    return this.keys.s || this.keys.arrowdown;
  }

  get boosting() {
    return this.keys[' '];
  }
}
