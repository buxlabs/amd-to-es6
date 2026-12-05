class MyClass {
  constructor() {
    this.foo = 'bar';
    this._helper = new Helper();
  }
}

class Helper {
  constructor() {
    this.name = 'Helper';
  }
  init() {
    // THIS NESTED CLASS WILL FAIL
    this._private = class Helper {
      constructor() {
        this.value = 123;
      }
    }
    this._util = new Util();
  }
}

function Util() {
  this.name = 'Util';
  this._private = class Helper {
    constructor() {
      this.value = 123;
    }
  }
}

var a = MyClass;
export {a as MyClass};
