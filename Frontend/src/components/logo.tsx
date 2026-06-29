export function Logo() {
  return (
    <div className="relative h-16 max-w-[21.694rem]">
      <img
        src="/images/logo/UNMlight.png"
        className="dark:hidden w-full h-full object-contain"
        alt="UNM logo"
        role="presentation"
      />

      <img
        src="/images/logo/UNMdark.png"
        className="hidden dark:block w-full h-full object-contain"
        alt="UNM logo"
        role="presentation"
      />
    </div>
  );
}
