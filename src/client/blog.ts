// Category filter on the blog listing.
const filters = [...document.querySelectorAll<HTMLElement>('[data-filter]')]
const posts = document.querySelectorAll<HTMLElement>('[data-category]')

for (const filter of filters) {
  filter.addEventListener('click', () => {
    const selected = filter.dataset['filter']
    for (const other of filters) other.setAttribute('aria-pressed', String(other === filter))
    for (const post of posts) post.hidden = selected !== 'All' && post.dataset['category'] !== selected
  })
}
