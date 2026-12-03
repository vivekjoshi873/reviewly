"use client";

import * as React from "react";
import * as RechartsPrimitive from "recharts";
import { cn } from "@/lib/utils";

export type ChartConfig = Record<
  string,
  {
    label?: React.ReactNode;
    color?: string;
  }
>;

const ChartContext = React.createContext<{ config: ChartConfig } | null>(null);

function useChart() {
  const ctx = React.useContext(ChartContext);
  if (!ctx) throw new Error("useChart must be used within ChartContainer");
  return ctx;
}

function useElementSize() {
  const [el, setEl] = React.useState<HTMLDivElement | null>(null);
  const [size, setSize] = React.useState({ width: 0, height: 0 });
  const attach = React.useCallback((node: HTMLDivElement | null) => {
    setEl(node);
    if (!node) {
      setSize({ width: 0, height: 0 });
      return;
    }
    const read = (tries = 0) => {
      const width = node.clientWidth;
      const height = node.clientHeight;
      if (width > 8 && height > 8) {
        setSize({ width, height });
        return;
      }
      if (tries < 20) requestAnimationFrame(() => read(tries + 1));
      else setSize({ width: Math.max(width, 320), height: Math.max(height, 260) });
    };
    read();
  }, []);
  React.useLayoutEffect(() => {
    if (!el) return;
    const update = () => setSize({ width: el.clientWidth, height: el.clientHeight });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    update();
    return () => ro.disconnect();
  }, [el]);
  return { attach, ...size };
}

const ChartContainer = React.forwardRef<
  HTMLDivElement,
  Omit<React.ComponentProps<"div">, "children"> & {
    config: ChartConfig;
    children: (size: { width: number; height: number }) => React.ReactNode;
  }
>(({ id, className, children, config, ...props }, forwarded) => {
  const uniqueId = React.useId();
  const chartId = `chart-${id ?? uniqueId.replace(/:/g, "")}`;
  const { attach, width, height } = useElementSize();
  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      attach(node);
      if (typeof forwarded === "function") forwarded(node);
      else if (forwarded) forwarded.current = node;
    },
    [forwarded, attach],
  );

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-chart={chartId}
        data-size={`${width}x${height}`}
        ref={setRefs}
        className={cn(
          "relative w-full [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50",
          className,
        )}
        {...props}
      >
        <style
          dangerouslySetInnerHTML={{
            __html: Object.entries(config)
              .filter(([, c]) => c.color)
              .map(([key, c]) => `[data-chart=${chartId}] { --color-${key}: ${c.color}; }`)
              .join("\n"),
          }}
        />
        {children({ width: width > 8 ? width : 720, height: height > 8 ? height : 260 })}
      </div>
    </ChartContext.Provider>
  );
});
ChartContainer.displayName = "Chart";

const ChartTooltip = RechartsPrimitive.Tooltip;

const ChartTooltipContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<typeof RechartsPrimitive.Tooltip> & React.ComponentProps<"div">
>(({ active, payload, className, label }, ref) => {
  const { config } = useChart();
  if (!active || !payload?.length) return null;
  return (
    <div
      ref={ref}
      className={cn("rounded-md border border-border bg-popover px-2.5 py-1.5 text-12 shadow-md", className)}
    >
      {label != null ? <div className="mb-1 text-muted-foreground">{String(label)}</div> : null}
      <div className="grid gap-1">
        {payload.map((item) => {
          const key = String(item.dataKey);
          const cfg = config[key];
          return (
            <div key={key} className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">{cfg?.label ?? key}</span>
              <span className="font-mono tabular">{item.value as number}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
});
ChartTooltipContent.displayName = "ChartTooltipContent";

function ChartLegendContent({ payload }: { payload?: Array<{ value: string; color?: string; dataKey?: string }> }) {
  const { config } = useChart();
  if (!payload?.length) return null;
  return (
    <div className="flex items-center justify-center gap-4 pt-2 text-12">
      {payload.map((item) => {
        const key = String(item.dataKey ?? item.value);
        return (
          <div key={key} className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm" style={{ background: item.color }} />
            <span className="text-muted-foreground">{config[key]?.label ?? key}</span>
          </div>
        );
      })}
    </div>
  );
}

export { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegendContent };
