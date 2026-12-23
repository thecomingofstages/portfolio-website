import Image from "next/image";

// Screenshots of the public /join page at 375px wide; `height` is the page's real height then.
const SHOTS = [
  { src: "/changes/join-before.jpg", title: "Before", note: "Every position open", width: 254, height: 16000, page: 23607 },
  { src: "/changes/join-after.jpg", title: "After", note: "Folded, as the page opens", width: 375, height: 4002, page: 4002 },
  { src: "/changes/join-after-open.jpg", title: "After, tapped", note: "ฝ่าย, แผนก and one position opened", width: 375, height: 5874, page: 5874 },
];

/** What a change to the public site looks like, before and after. */
export default function Changes() {
  return (
    <section className="flex max-w-6xl flex-col gap-4">
      <h1 className="text-h1 font-extrabold">What changed</h1>
      <p className="text-muted">/join on a phone: positions now fold by ฝ่าย, แผนก and position. Taken 23 Dec 2026.</p>
      <div className="grid grid-cols-3 items-start gap-3">
        {SHOTS.map((shot) => (
          <figure key={shot.src} className="flex min-w-0 flex-col gap-2">
            <figcaption className="flex flex-col">
              <h2 className="text-h3 font-semibold">{shot.title}</h2>
              <span className="text-muted">{shot.note}</span>
              <span className="text-muted">{shot.page.toLocaleString("en-US")}px tall</span>
            </figcaption>
            <Image
              src={shot.src}
              alt={`/join on a phone, ${shot.title.toLowerCase()}: ${shot.note}`}
              width={shot.width}
              height={shot.height}
              unoptimized
              className="h-auto w-full"
            />
          </figure>
        ))}
      </div>
    </section>
  );
}
