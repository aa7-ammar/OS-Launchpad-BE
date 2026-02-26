// app/page.tsx
export default function HomePage() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Open Source Dashboard</h1>
        <p className="text-xl mb-8">Track your contributions and discover new projects</p>
        <a 
          href="/api/auth/signin" 
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          Sign In
        </a>
      </div>
    </div>
  );
}
