const sort = document.querySelector('#reverse')
const grid = document.querySelector('.grid')
sort.hidden = false
sort.addEventListener('click', () => {
  grid.append(...Array.from(grid.children).reverse())
  sort.textContent = sort.textContent === '倒序浏览' ? '恢复顺序' : '倒序浏览'
})
