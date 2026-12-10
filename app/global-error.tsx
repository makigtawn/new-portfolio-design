"use client";

export default function GlobalError() {
  return (
    <html lang="en">
      <body>
        <main>
          <h1>Website temporarily unavailable</h1>
          <p>
            The website could not load its published content. Please try again
            later.
          </p>
          <p>
            If you manage this website, check the server’s database
            configuration and connection logs.
          </p>
          <button type="button" onClick={() => window.location.reload()}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
