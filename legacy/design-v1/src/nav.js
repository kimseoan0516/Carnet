// 화면 이동 — 화면 파일끼리 서로 import 하지 않도록 이름으로 부릅니다.
//   nav.push('Story', { art })  /  nav.pop()  /  nav.toast('…')
const registry = {};
export const register = obj => Object.assign(registry, obj);
export const getScreen = name => registry[name];

export const nav = {
  _push: () => {}, _pop: () => {}, _toast: () => {}, _reset: () => {},
  push(name, props) { this._push(name, props); },
  pop() { this._pop(); },
  toast(m) { this._toast(m); },
  reset() { this._reset(); },
};
