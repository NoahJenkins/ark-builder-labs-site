# Blog Posts

Each `.mdx` file here is one post. `my-post.mdx` is published at `/blog/my-post`.

```mdx
---
title: "Your Post Title"
excerpt: "A brief description of your post"
category: "Web Development"
publishedAt: "2026-08-30"
readTime: "5 min read"
featured: false
image: "/assets/images/blog/your-image.png"
---

# Your Post Title

Write the post here.
```

## Front Matter

- `title` (required): The post title
- `excerpt` (required): Brief description for the blog listing
- `category` (required): Post category for filtering
- `publishedAt` (required): Publication date as YYYY-MM-DD
- `readTime` (optional): Estimated reading time, defaults to "5 min read"
- `featured` (optional): Whether to feature the post, defaults to false
- `image` (optional): Path to the post image, replaces the placeholder

Each field is one `name: value` line. Lists and nested values are not supported.

## Supported Markdown

- Headings, paragraphs, **bold**, *italic*, `inline code`
- Links to `https:` and `mailto:` addresses, and to paths that start with `/`
- Images: `![Alt text](/assets/images/blog/diagram.png)`
- Bullet and numbered lists, one level deep
- Block quotes and fenced code blocks

Tables, nested lists, horizontal rules, HTML and React components are not supported.
The build stops with an error that names the problem, so nothing is published half-rendered.
To add a feature, extend `src/lib/markdown.ts`.

## Images

Put images in `public/assets/images/blog/`. 1200x630 px works best for a post image.

Nothing resizes images during the build. For a fast page, save smaller WebP copies beside
the original, with the width in the name. The page uses every one it finds:

```
your-image.png          # original, used for social cards
your-image-640.webp     # phones
your-image-1024.webp    # larger screens
```

For example: `cwebp -q 75 -resize 640 0 your-image.png -o your-image-640.webp`.
Without them the original is used.
