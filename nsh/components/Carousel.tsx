import { effect, split, View, type JSX } from "nsh";
import {
  Carousel as BaseCarousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPagination,
  CarouselPaginationItem,
  CarouselPrevious,
  type CarouselProps as BaseCarouselProps,
} from "nsh/base";
import { Icon } from "../icons";
import { cx } from "../utils";

export interface CarouselProps extends Omit<BaseCarouselProps, "children" | "index" | "defaultIndex" | "axis" | "onChange"> {
  activeIndex?: number;
  defaultActiveIndex?: number;
  slideDirection?: "horizontal" | "vertical";
  showArrow?: boolean;
  showIndicator?: boolean;
  theme?: "light" | "dark";
  children?: JSX.Element | JSX.Element[];
  onChange?: (index: number, previousIndex: number) => void;
}

function slidesOf(children: JSX.Element | JSX.Element[] | undefined): JSX.Element[] {
  if (children === undefined) return [];
  return (Array.isArray(children) ? children : [children]).filter(Boolean) as JSX.Element[];
}

/** Semi's slide carousel over `nsh/base`'s native scrolling carousel behavior. */
export function Carousel(props: CarouselProps) {
  const [own, rest] = split(props, ["activeIndex", "defaultActiveIndex", "slideDirection", "showArrow", "showIndicator", "theme", "children", "onChange"]);
  const slides = slidesOf(own.children);
  let previous = own.activeIndex ?? own.defaultActiveIndex ?? 0;
  effect(() => {
    if (own.activeIndex !== undefined) previous = own.activeIndex;
  });
  const light = own.theme !== "dark";
  const many = slides.length > 1;
  const changed = ({ index }: { index: number }) => {
    const before = previous;
    previous = index;
    props.onChange?.(index, before);
  };
  return (
    <BaseCarousel
      {...rest}
      index={own.activeIndex}
      defaultIndex={own.defaultActiveIndex}
      axis={own.slideDirection ?? "horizontal"}
      looping={props.looping ?? true}
      onChange={changed}
      class={cx("relative self-start overflow-hidden rounded-(--radius-medium) bg-muted", props.class)}
    >
      <CarouselContent class="h-full">
        {slides.map((slide, index) => (
          <CarouselItem accessibilityLabel={`Slide ${index + 1}`} class="h-full w-full">
            {slide}
          </CarouselItem>
        ))}
      </CarouselContent>
      {own.showArrow !== false && many ? (
        <>
          <CarouselPrevious accessibilityLabel="Previous slide" class={cx("absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full p-1.5 transition-colors disabled:opacity-30", light ? "text-white/40 hover:text-white" : "text-black/50 hover:text-black")}>
            <Icon name="chevron-left" size={16} tint="currentColor" />
          </CarouselPrevious>
          <CarouselNext accessibilityLabel="Next slide" class={cx("absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full p-1.5 transition-colors disabled:opacity-30", light ? "text-white/40 hover:text-white" : "text-black/50 hover:text-black")}>
            <Icon name="chevron-right" size={16} tint="currentColor" />
          </CarouselNext>
        </>
      ) : null}
      {own.showIndicator !== false && many ? (
        <CarouselPagination accessibilityLabel="Choose a slide" class="absolute bottom-2 left-1/2 z-10 -translate-x-1/2 flex-row gap-1.5">
          {slides.map((_slide, index) => (
            <CarouselPaginationItem
              index={index}
              accessibilityLabel={`Go to slide ${index + 1}`}
              class={cx(
                "size-2 rounded-full transition-colors",
                light ? "bg-white/40 hover:bg-white/70 selected:bg-white" : "bg-black/50 hover:bg-black/70 selected:bg-black",
              )}
            />
          ))}
        </CarouselPagination>
      ) : null}
    </BaseCarousel>
  );
}
