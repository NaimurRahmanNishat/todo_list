// src/components/Header.tsx

const Header = () => {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-center">
      <div className="flex flex-col gap-2 items-center justify-center">

        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl text-center">
          আমার দৈনন্দিন কাজগুলো
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          আপনার দিনটিকে গুছিয়ে নিন। যা গুরুত্বপূর্ণ, তার ওপর মনোযোগ দিন।
        </p>
      </div>
    </header>
  );
}

export default Header;
