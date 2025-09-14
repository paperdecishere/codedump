// script.js

document.addEventListener('DOMContentLoaded', () => {
  // Slide-in intro (simple with IntersectionObserver)
  document.querySelectorAll('.slide').forEach((el) => {
    const delay = Number(el.dataset.delay) || 0;
    const obs = new IntersectionObserver((entries, ob) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setTimeout(() => el.classList.add('in'), delay);
          ob.unobserve(el);
        }
      });
    }, { threshold: 0.1 });
    obs.observe(el);
  });

  // --- Forum page logic ---
  const postsDiv = document.getElementById('posts');
  const postForm = document.getElementById('postForm');
  const codeInput = document.getElementById('codeInput');
  const clearBtn = document.getElementById('clearBtn');

  async function loadPosts() {
    if (!postsDiv) return;
    postsDiv.innerHTML = 'Loading...';
    try {
      const res = await fetch('/api/posts');
      const posts = await res.json();
      postsDiv.innerHTML = '';
      if (!posts.length) {
        postsDiv.textContent = 'No posts yet — be the first!';
        return;
      }
      posts.forEach(post => {
        const wrap = document.createElement('div');
        wrap.className = 'post';
        const pre = document.createElement('pre');
        const codeEl = document.createElement('code');
        // Use textContent to avoid executing any HTML/JS (prevents XSS)
        codeEl.textContent = post.code;
        pre.appendChild(codeEl);
        wrap.appendChild(pre);
        postsDiv.appendChild(wrap);
      });
    } catch (err) {
      postsDiv.textContent = 'Failed to load posts';
      console.error(err);
    }
  }

  if (postForm) {
    postForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const code = codeInput.value;
      if (!code || !code.trim()) {
        alert('Please enter some code!');
        return;
      }
      try {
        await fetch('/api/posts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code })
        });
        codeInput.value = '';
        loadPosts();
      } catch (err) {
        alert('Failed to post');
        console.error(err);
      }
    });

    // clear (development helper)
    if (clearBtn) {
      clearBtn.addEventListener('click', async () => {
        if (!confirm('Clear all posts? (dev endpoint)')) return;
        await fetch('/api/clear', { method: 'POST' });
        loadPosts();
      });
    }

    loadPosts();
  }
});
