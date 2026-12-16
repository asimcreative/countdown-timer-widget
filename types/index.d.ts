// Type definitions for @asimcreative/countdown-timer-widget

export type Unit = 'days' | 'hours' | 'minutes' | 'seconds';

export interface Parts {
  /** Milliseconds left. */
  total: number;
  days?: number;
  hours?: number;
  minutes?: number;
  seconds?: number;
}

export interface EvergreenOptions {
  /** "48h", "2d 6h", "90m" or milliseconds. */
  duration: string | number;
  /** localStorage key suffix. Default: the element id, then "evergreen". */
  key?: string;
  /** Start a new period when it runs out. Default false. */
  restart?: boolean;
}

export interface CountdownStrings {
  /** Live region text; {time} becomes "2 days, 3 hours and 4 minutes". */
  remaining?: string;
  lessThanMinute?: string;
  /** Announced at the end when there is no completeMessage. */
  complete?: string;
}

export interface CountdownOptions {
  /** Target: Date, timestamp, ISO string with offset, or wall-clock string read in timeZone. */
  to?: Date | number | string | null;
  /** IANA zone such as "Asia/Karachi" for wall-clock targets. Default: the visitor's zone. */
  timeZone?: string;
  format?: 'full' | 'compact';
  /** Units to show, largest first. The largest absorbs the rest. */
  units?: Unit[];
  /** Intl unit display, custom labels, or false to hide labels. */
  labels?: 'long' | 'short' | 'narrow' | false | Partial<Record<Unit, string | [string, string]>>;
  /** BCP 47 locale for digits and labels. Default: nearest [lang], then the browser. */
  locale?: string;
  /** Two-digit values. Default true. */
  pad?: boolean;
  /** Hide leading units that are zero. Default false. */
  trim?: boolean;
  completeMessage?: string;
  evergreen?: string | number | EvergreenOptions | null;
  theme?: 'auto' | 'light' | 'dark';
  /** Accessible name for the timer, e.g. "Sale ends in". */
  label?: string;
  /** Live announcements once a minute, or off. Default 'minute'. */
  announce?: 'minute' | 'off';
  strings?: CountdownStrings;
  autoStart?: boolean;
  injectStyles?: boolean;
  /** CSP nonce for the injected <style> tag. */
  nonce?: string;
  onTick?: (parts: Parts, countdown: Countdown) => void;
  onComplete?: (countdown: Countdown) => void;
}

export class Countdown {
  constructor(element: Element | string, options?: CountdownOptions);
  static get(element: Element): Countdown | null;
  readonly el: HTMLElement;
  options: CountdownOptions;
  /** Target instant in ms since the epoch. */
  target: number;
  locale: string | undefined;
  units: Unit[];
  start(): this;
  stop(): this;
  /** Milliseconds left (never negative). */
  remaining(): number;
  parts(): Parts;
  tick(): void;
  render(ms?: number): Parts;
  update(options: CountdownOptions): this;
  /** Evergreen only: start a new period for this visitor. */
  reset(): this;
  /** Stop and restore the element's original content and attributes. */
  destroy(): void;
}

export function createCountdown(element: Element | string, options?: CountdownOptions): Countdown;
export function autoInit(root?: ParentNode | Element | null, defaults?: CountdownOptions): Countdown[];
export function optionsFromData(element: HTMLElement): CountdownOptions;
export function parseTarget(to: Date | number | string, timeZone?: string): number;
export function parseDuration(input: string | number): number;

declare const CountdownTimerWidget: {
  Countdown: typeof Countdown;
  createCountdown: typeof createCountdown;
  autoInit: typeof autoInit;
  parseTarget: typeof parseTarget;
  parseDuration: typeof parseDuration;
};
export default CountdownTimerWidget;
