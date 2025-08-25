// src/pages/Error.js - এই ফাইলটি check করুন
import React from 'react';

// ✅ সঠিক export
export default function ErrorPage() {
  return (
    <div style={{ padding: '50px', textAlign: 'center' }}>
      <h1>404 - Page Not Found</h1>
      <p>The page you are looking for does not exist.</p>
    </div>
  );
}

// ❌ ভুল export (avoid)
// export { ErrorPage };
// export const ErrorPage = () => {};