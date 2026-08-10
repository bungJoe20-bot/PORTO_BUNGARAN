<script>
  import SectionHeader from "../components/SectionHeader.svelte";
  import GlassContainer from "../components/GlassContainer.svelte";
  import Button from "../components/Button.svelte";

  const recipientEmail = "bungaranjeremi20@gmail.com";
  let formState = "idle";

  function handleSubmit(e) {
    e.preventDefault();

    const form = e.currentTarget;
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    if (!name || !email || !message) {
      formState = "idle";
      return;
    }

    formState = "submitting";

    const subject = encodeURIComponent(`New message from ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
    );

    window.location.href = `mailto:${recipientEmail}?subject=${subject}&body=${body}`;

    form.reset();
    formState = "success";

    setTimeout(() => {
      formState = "idle";
    }, 3000);
  }
</script>

<section id="contact" class="contact-section">
  <div class="container">
    <SectionHeader title="Get In Touch" subtitle="Contact" align="center" />

    <div class="contact-wrapper">
      <GlassContainer padding="3rem" className="contact-card">
        <div class="contact-info">
          <h3 class="info-title text-gradient">Let's build something extraordinary.</h3>
          <p class="info-desc">
            I'm currently open for new opportunities. Whether you have a question or
            just want to say hi, I'll try my best to get back to you!
          </p>
          <div class="socials">
            <a href="https://github.com/" target="_blank" rel="noreferrer" class="social-link" aria-label="GitHub">
              <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
              </svg>
            </a>
            <a href="https://www.linkedin.com/in/bungaran-jeremi-jonatan-6303a5288/" target="_blank" rel="noreferrer" class="social-link" aria-label="LinkedIn">
              <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                <rect x="2" y="9" width="4" height="12"></rect>
                <circle cx="4" cy="4" r="2"></circle>
              </svg>
            </a>
            <a href="mailto:bungaranjeremi@gmail.com" class="social-link" aria-label="Email">
              <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
            </a>
          </div>
        </div>

        <form class="contact-form" on:submit={handleSubmit}>
          <div class="input-group">
            <input type="text" id="name" required placeholder=" " />
            <label for="name">Name</label>
            <div class="input-border"></div>
          </div>
          <div class="input-group">
            <input type="email" id="email" required placeholder=" " />
            <label for="email">Email</label>
            <div class="input-border"></div>
          </div>
          <div class="input-group">
            <textarea id="message" rows="4" required placeholder=" "></textarea>
            <label for="message">Message</label>
            <div class="input-border"></div>
          </div>
          <div class="submit-wrapper">
            {#if formState === "idle"}
              <Button type="submit" variant="primary">Send Message</Button>
            {:else if formState === "submitting"}
              <div class="spinner-btn"><div class="spinner"></div> Sending...</div>
            {:else if formState === "success"}
              <div class="success-msg text-gradient">Message Sent Successfully!</div>
            {/if}
          </div>
        </form>
      </GlassContainer>
    </div>
  </div>
</section>

<style>
  .contact-section {
    background-color: var(--bg-section);
    transition: background-color 0.4s ease;
  }

  .contact-wrapper { max-width: 900px; margin: 0 auto; }

  :global(.contact-card) {
    display: grid !important;
    grid-template-columns: 1fr 1.5fr;
    gap: 3rem;
  }

  .info-title {
    font-size: 1.8rem;
    line-height: 1.3;
    margin-bottom: 1rem;
    font-weight: 700;
  }

  .info-desc {
    color: var(--text-secondary);
    margin-bottom: 2rem;
    font-size: 0.95rem;
    line-height: 1.7;
    transition: color 0.4s ease;
  }

  .socials { display: flex; gap: 1rem; }

  .social-link {
    width: 46px; height: 46px;
    border-radius: 50%;
    background: var(--glass-bg);
    border: 1px solid var(--glass-border);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--text-secondary);
    transition: all 0.3s ease;
  }

  .social-link:hover {
    color: var(--text-primary);
    border-color: var(--accent-purple);
    box-shadow: 0 0 15px var(--accent-purple-dim);
    transform: translateY(-4px);
  }

  .contact-form { display: flex; flex-direction: column; gap: 2rem; }

  .input-group { position: relative; }

  input, textarea {
    width: 100%;
    background: var(--input-bg);
    border: none;
    border-bottom: 1px solid var(--glass-border);
    padding: 0.5rem 0;
    color: var(--text-primary);
    font-family: var(--font-primary);
    font-size: 1rem;
    resize: vertical;
    transition: color 0.4s ease, border-color 0.4s ease;
  }

  input:focus, textarea:focus { outline: none; }

  label {
    position: absolute;
    left: 0; top: 0.5rem;
    color: var(--text-secondary);
    transition: all 0.3s ease;
    pointer-events: none;
    font-size: 0.95rem;
  }

  input:focus ~ label, textarea:focus ~ label,
  input:not(:placeholder-shown) ~ label, textarea:not(:placeholder-shown) ~ label {
    top: -1.2rem; font-size: 0.78rem; color: var(--accent-blue);
  }

  .input-border {
    position: absolute;
    bottom: 0; left: 0;
    width: 0; height: 2px;
    background: linear-gradient(90deg, var(--accent-blue), var(--accent-purple));
    transition: width 0.3s ease;
  }

  input:focus ~ .input-border, textarea:focus ~ .input-border { width: 100%; }

  .submit-wrapper { height: 50px; display: flex; align-items: center; }

  .spinner-btn { display: flex; align-items: center; gap: 1rem; color: var(--accent-blue); font-weight: 600; }

  .spinner {
    width: 20px; height: 20px;
    border: 2px solid var(--accent-blue-dim);
    border-top-color: var(--accent-blue);
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin { to { transform: rotate(360deg); } }

  .success-msg { font-weight: 600; font-size: 1.1rem; }

  @media (max-width: 768px) {
    :global(.contact-card) { grid-template-columns: 1fr !important; }
  }
</style>
