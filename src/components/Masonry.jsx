import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import "./Masonry.css";

const EASING = "cubic-bezier(0.16, 1, 0.3, 1)";

function useMeasure() {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    if (!ref.current) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return [ref, size];
}

function preloadImages(urls) {
  return Promise.all(
    urls.map(
      (src) =>
        new Promise((resolve) => {
          const image = new Image();
          image.onload = image.onerror = () => resolve();
          image.src = src;
        }),
    ),
  );
}

export default function Masonry({
  items = [],
  ease = "power3.out",
  duration = 0.6,
  stagger = 0.05,
  animateFrom = "bottom",
  scaleOnHover = true,
  hoverScale = 0.95,
  blurToFocus = true,
  colorShiftOnHover = false,
}) {
  const [containerRef, size] = useMeasure();
  const [imagesReady, setImagesReady] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const itemRefs = useRef(new Map());
  const hasMounted = useRef(false);

  useEffect(() => {
    if (!isInView) return undefined;

    let active = true;
    setImagesReady(false);
    preloadImages(items.map((item) => item.img)).then(() => {
      if (active) setImagesReady(true);
    });
    return () => {
      active = false;
    };
  }, [isInView, items]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return undefined;
    if (typeof IntersectionObserver !== "function") {
      setIsInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsInView(true);
        observer.disconnect();
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [containerRef]);

  const layout = useMemo(() => {
    if (!size.width || !items.length) return { items: [], height: 0 };
    const columns =
      size.width >= 1000
        ? 6
        : size.width >= 760
          ? 4
          : size.width >= 540
            ? 3
            : size.width >= 350
              ? 2
              : 1;
    const gap = size.width >= 700 ? 14 : 10;
    const columnWidth = (size.width - gap * (columns - 1)) / columns;
    const mobileLandscapeFirst = size.width <= 640;

    const tallItem = items.find((item) => item.spanRows === 2);
    const rowOne = items
      .filter((item) => item.row === 1)
      .sort((a, b) => a.order - b.order);
    const rowTwo = items
      .filter((item) => item.row === 2)
      .sort((a, b) => a.order - b.order);

    if (
      tallItem &&
      size.width >= 900 &&
      rowOne.length &&
      rowTwo.length
    ) {
      const tallAspect = tallItem.aspect || 1;
      const aspectOne = rowOne.reduce(
        (sum, item) => sum + (item.aspect || 1),
        0,
      );
      const aspectTwo = rowTwo.reduce(
        (sum, item) => sum + (item.aspect || 1),
        0,
      );
      const rowOneGaps = gap * (rowOne.length - 1);
      const rowTwoGaps = gap * (rowTwo.length - 1);
      const constrainedWidth = size.width - gap - tallAspect * gap;
      const availableWidth =
        (constrainedWidth +
          tallAspect *
            (rowOneGaps / aspectOne + rowTwoGaps / aspectTwo)) /
        (1 + tallAspect * (1 / aspectOne + 1 / aspectTwo));
      const rowOneHeight = (availableWidth - rowOneGaps) / aspectOne;
      const rowTwoHeight = (availableWidth - rowTwoGaps) / aspectTwo;
      const rowTwoY = rowOneHeight + gap;
      const tallWidth = tallAspect * (rowOneHeight + rowTwoHeight + gap);
      const indexById = new Map(
        items.map((item, index) => [item.id, index]),
      );
      const placements = [];
      let rowOneX = 0;
      rowOne.forEach((item) => {
        const aspect = item.aspect || 1;
        const width = aspect * rowOneHeight;
        placements.push({
          ...item,
          x: rowOneX,
          y: 0,
          w: width,
          h: rowOneHeight,
          index: indexById.get(item.id),
        });
        rowOneX += width + gap;
      });
      let rowTwoX = 0;
      rowTwo.forEach((item) => {
        const aspect = item.aspect || 1;
        const width = aspect * rowTwoHeight;
        placements.push({
          ...item,
          x: rowTwoX,
          y: rowTwoY,
          w: width,
          h: rowTwoHeight,
          index: indexById.get(item.id),
        });
        rowTwoX += width + gap;
      });
      placements.push({
        ...tallItem,
        x: size.width - tallWidth,
        y: 0,
        w: tallWidth,
        h: rowOneHeight + rowTwoHeight + gap,
        index: indexById.get(tallItem.id),
      });
      return {
        items: placements,
        height: rowOneHeight + rowTwoHeight + gap,
      };
    }

    const columnHeights = new Array(columns).fill(0);
    const preparedItems = items
      .map((item, index) => {
        const aspect = item.aspect || 1;
        const isLandscape = aspect >= 1;
        const preferredSpan = mobileLandscapeFirst
          ? isLandscape
            ? columns
            : 1
          : item.span || (aspect >= 1.3 ? 2 : 1);
        const span = Math.min(columns, preferredSpan);
        const slotWidth = columnWidth * span + gap * (span - 1);
        let width = slotWidth;
        let height = width / aspect;
        if (item.maxHeight && height > item.maxHeight) {
          height = item.maxHeight;
          width = height * aspect;
        }
        return {
          item,
          index,
          aspect,
          span,
          slotWidth,
          width,
          height,
          mobileGroup: isLandscape ? 0 : 1,
        };
      })
      .sort((a, b) => {
        if (mobileLandscapeFirst) {
          return a.mobileGroup - b.mobileGroup || a.index - b.index;
        }
        return (
          b.span - a.span ||
          b.height - a.height ||
          b.aspect - a.aspect ||
          a.index - b.index
        );
      });

    const placements = preparedItems.map(
      ({ item, index, aspect, span, slotWidth, width, height }) => {
      let column = 0;
      let bottom = Number.POSITIVE_INFINITY;
      for (let start = 0; start <= columns - span; start += 1) {
        const candidate = Math.max(
          ...columnHeights.slice(start, start + span),
        );
        if (candidate < bottom) {
          bottom = candidate;
          column = start;
        }
      }
      const x =
        column * (columnWidth + gap) + (slotWidth - width) / 2;
      const y = bottom === Number.POSITIVE_INFINITY ? 0 : bottom;
      const nextBottom = y + height + gap;
      for (let current = column; current < column + span; current += 1) {
        columnHeights[current] = nextBottom;
      }
      return { ...item, x, y, w: width, h: height, index };
      },
    );
    return {
      items: placements,
      height: Math.max(0, Math.max(...columnHeights) - gap),
    };
  }, [items, size.width]);

  useLayoutEffect(() => {
    if (!imagesReady || !isInView || !layout.items.length || hasMounted.current) {
      return;
    }

    layout.items.forEach((item, index) => {
      const element = itemRefs.current.get(item.id);
      if (!element) return;
      let startX = item.x;
      let startY = item.y + 100;
      if (animateFrom === "bottom") startY = window.innerHeight + 200;
      if (animateFrom === "top") startY = -200;
      if (animateFrom === "left") {
        startX = -200;
        startY = item.y;
      }
      if (animateFrom === "right") {
        startX = window.innerWidth + 200;
        startY = item.y;
      }
      element.animate(
        [
          {
            opacity: 0,
            transform: `translate3d(${startX}px, ${startY}px, 0)`,
            filter: blurToFocus ? "blur(10px)" : "blur(0px)",
          },
          {
            opacity: 1,
            transform: `translate3d(${item.x}px, ${item.y}px, 0)`,
            filter: "blur(0px)",
          },
        ],
        {
          duration: 1600,
          delay: index * stagger * 1000,
          easing: EASING,
          fill: "backwards",
        },
      );
    });
    hasMounted.current = true;
  }, [
    animateFrom,
    blurToFocus,
    imagesReady,
    isInView,
    layout.items,
    stagger,
  ]);

  return (
    <div
      ref={containerRef}
      className="masonry-list"
      style={{ height: `${layout.height}px` }}
    >
      {layout.items.map((item) => (
        <div
          className="masonry-item"
          data-key={item.id}
          ref={(node) => {
            if (node) itemRefs.current.set(item.id, node);
            else itemRefs.current.delete(item.id);
          }}
          style={{
            width: `${item.w}px`,
            height: `${item.h}px`,
            opacity: imagesReady && isInView ? 1 : 0,
            transform: `translate3d(${item.x}px, ${item.y}px, 0)`,
            transition: hasMounted.current
              ? `transform ${duration}s ${EASING}, width ${duration}s ${EASING}, height ${duration}s ${EASING}`
              : undefined,
          }}
          key={item.id}
        >
          <div
            className={`masonry-item-inner ${
              scaleOnHover ? "is-scalable" : ""
            }`}
            style={{ "--hover-scale": hoverScale }}
            role="img"
            aria-label={item.alt}
          >
            <img
              src={isInView ? item.img : undefined}
              alt={item.alt}
              draggable="false"
              loading="lazy"
              decoding="async"
            />
            {colorShiftOnHover ? (
              <span className="color-overlay" aria-hidden="true" />
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}
