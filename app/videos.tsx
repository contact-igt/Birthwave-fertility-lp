"use client";

import Image from "next/image";
import { type MouseEvent, useRef, useState } from "react";
import { Icon } from "./icons";

const videoIds = ["udeNIkjJKJ4", "ZSzgRHecM3c", "0D_D0Q9lZW4"];
const watch = (id: string) => `https://www.youtube.com/watch?v=${id}`;

export function Videos({ titles }: { titles: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);
  const [active, setActive] = useState<number | null>(null);

  function openVideo(event: MouseEvent<HTMLAnchorElement>, index: number) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.current?.showModal) return;
    event.preventDefault();
    trigger.current = event.currentTarget;
    setActive(index);
    dialog.current.showModal();
  }

  return (
    <>
      <div className="videos">
        {titles.map((title, index) => (
          <article key={title}>
            <a className="video-card" href={watch(videoIds[index])} target="_blank" rel="noreferrer" onClick={(event) => openVideo(event, index)}>
              <div className="video-thumb">
                <Image src={`/images/video-${index}.webp`} alt="" width={480} height={270} sizes="(max-width: 640px) 92vw, (max-width: 900px) 44vw, 28vw" />
                <span className="play-icon"><Icon name="play" size={24} /></span>
              </div>
              <h3>{title} <Icon name="upRight" size={16} /></h3>
            </a>
          </article>
        ))}
      </div>
      <dialog className="video-dialog" ref={dialog} aria-labelledby="video-title" onClose={() => {
        setActive(null);
        trigger.current?.focus();
      }} onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}>
        <div className="video-dialog-inner">
          <div className="video-dialog-heading">
            <h2 id="video-title">{active !== null ? titles[active] : "Video"}</h2>
            <button type="button" className="icon-button" aria-label="Close video" onClick={() => dialog.current?.close()}><Icon name="close" size={24} /></button>
          </div>
          {active !== null && <>
            <iframe src={`https://www.youtube-nocookie.com/embed/${videoIds[active]}?autoplay=1`} title={titles[active]} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" />
            <a href={watch(videoIds[active])} target="_blank" rel="noreferrer" className="text-link">Watch on YouTube <Icon name="upRight" size={16} /></a>
          </>}
        </div>
      </dialog>
    </>
  );
}
