import '@testing-library/jest-dom/vitest'

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = globalThis.ResizeObserver || ResizeObserverMock

if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {
      return false
    },
  })
}

if (!window.scrollTo) {
  window.scrollTo = () => {}
}

if (!URL.createObjectURL) {
  URL.createObjectURL = () => 'blob:stockroom-test'
}
if (!URL.revokeObjectURL) {
  URL.revokeObjectURL = () => {}
}

if (!window.print) {
  window.print = () => {}
}

const anchorClick = HTMLAnchorElement.prototype.click
HTMLAnchorElement.prototype.click = function click() {
  if (this.href?.startsWith('blob:')) return
  return anchorClick.call(this)
}
