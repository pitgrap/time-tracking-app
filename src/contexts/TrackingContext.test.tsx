import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { SettingsContextProvider } from "./SettingsContext";
import { TrackingContextProvider, useTrackingActions, useTrackingContext } from "./TrackingContext";

const Consumer: React.FC = () => {
  const { tracking } = useTrackingContext();
  const { resetToday, setCustomStart } = useTrackingActions();
  return (
    <div>
      <span data-testid="start">{tracking.start}</span>
      <span data-testid="end">{tracking.end}</span>
      <button onClick={resetToday}>reset</button>
      <button onClick={() => setCustomStart(123456)}>custom-start</button>
    </div>
  );
};

// Simulates the Settings dialog: it can call resetToday()/setCustomStart()
// without ever rendering the live tracking display, and - crucially - without
// subscribing to the ticking TrackingContext at all.
const SettingsLikeConsumer: React.FC = () => {
  const { resetToday } = useTrackingActions();
  return <button onClick={resetToday}>reset</button>;
};

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("TrackingContextProvider", () => {
  it("clears its ticking interval on unmount", () => {
    vi.useFakeTimers();
    const clearIntervalSpy = vi.spyOn(global, "clearInterval");

    const { unmount } = render(
      <TrackingContextProvider>
        <Consumer />
      </TrackingContextProvider>,
    );

    unmount();

    expect(clearIntervalSpy).toHaveBeenCalled();
    clearIntervalSpy.mockRestore();
  });

  it("resetToday() applies immediately and persists, without a Tracking view mounted", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 5, 9, 0, 0));

    // Only a settings-like consumer is mounted - nothing reads/displays
    // `tracking`, simulating the real app on a day off where Tracking unmounts
    // (this is exactly the scenario where the old localStorage-flag signal
    // could get orphaned until Tracking happened to mount again).
    render(
      <TrackingContextProvider>
        <SettingsLikeConsumer />
      </TrackingContextProvider>,
    );

    act(() => {
      vi.advanceTimersByTime(60 * 1000);
    });

    act(() => {
      screen.getByText("reset").click();
    });

    const keys = Object.keys(localStorage).filter((key) => key.startsWith("tracking_"));
    expect(keys).toHaveLength(1);
    const stored = JSON.parse(localStorage.getItem(keys[0])!);
    expect(stored.start).toBe(stored.end);
    expect(stored.start).toBe(new Date(2026, 0, 5, 9, 1, 0).getTime());
  });

  describe("days off", () => {
    const weekdaysExcept = (excluded: Date) => [0, 1, 2, 3, 4, 5, 6].filter((day) => day !== excluded.getDay());
    const trackingKeys = () => Object.keys(localStorage).filter((key) => key.startsWith("tracking_"));

    const renderWithWorkingDays = (workingDays: number[]) => {
      localStorage.setItem("configuration", JSON.stringify({ dailyWork: 8, dailyPause: 0, workingDays }));
      return render(
        <SettingsContextProvider>
          <TrackingContextProvider>
            <Consumer />
          </TrackingContextProvider>
        </SettingsContextProvider>,
      );
    };

    it("does not record a tracking while the tab is open on a day off", async () => {
      vi.useFakeTimers();
      const dayOff = new Date(2026, 0, 3, 10, 0, 0);
      vi.setSystemTime(dayOff);

      renderWithWorkingDays(weekdaysExcept(dayOff));

      await act(async () => {
        await vi.advanceTimersByTimeAsync(60 * 1000);
      });

      expect(trackingKeys()).toHaveLength(0);
    });

    it("stops recording once the clock rolls over from a working day into a day off", async () => {
      vi.useFakeTimers();
      const beforeMidnight = new Date(2026, 0, 2, 23, 59, 58);
      const afterMidnight = new Date(2026, 0, 3, 0, 0, 2);
      vi.setSystemTime(beforeMidnight);

      renderWithWorkingDays(weekdaysExcept(afterMidnight));

      await act(async () => {
        await vi.advanceTimersByTimeAsync(afterMidnight.getTime() - beforeMidnight.getTime());
      });
      await act(async () => {
        await vi.advanceTimersByTimeAsync(60 * 60 * 1000);
      });

      const keys = trackingKeys();
      expect(keys).toEqual(["tracking_2026-01-02"]);
      expect(JSON.parse(localStorage.getItem(keys[0])!).end).toBeLessThan(afterMidnight.getTime());
    });

    it("keeps recording on a working day", async () => {
      vi.useFakeTimers();
      const workingDay = new Date(2026, 0, 5, 9, 0, 0);
      vi.setSystemTime(workingDay);

      renderWithWorkingDays([workingDay.getDay()]);

      await act(async () => {
        await vi.advanceTimersByTimeAsync(60 * 1000);
      });

      const keys = trackingKeys();
      expect(keys).toEqual(["tracking_2026-01-05"]);
      expect(JSON.parse(localStorage.getItem(keys[0])!).end).toBe(new Date(2026, 0, 5, 9, 1, 0).getTime());
    });
  });

  it("setCustomStart() updates only the start time", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 5, 9, 0, 0));

    render(
      <TrackingContextProvider>
        <Consumer />
      </TrackingContextProvider>,
    );

    const endBefore = screen.getByTestId("end").textContent;

    act(() => {
      screen.getByText("custom-start").click();
    });

    expect(screen.getByTestId("start")).toHaveTextContent("123456");
    expect(screen.getByTestId("end")).toHaveTextContent(endBefore!);
  });

  it("does not re-render a consumer that only uses the stable actions, even as the clock ticks", async () => {
    vi.useFakeTimers();
    let actionsOnlyRenderCount = 0;

    const ActionsOnlyConsumer: React.FC = () => {
      useTrackingActions();
      actionsOnlyRenderCount++;
      return null;
    };

    render(
      <TrackingContextProvider>
        <ActionsOnlyConsumer />
      </TrackingContextProvider>,
    );

    expect(actionsOnlyRenderCount).toBe(1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });

    expect(actionsOnlyRenderCount).toBe(1);
  });
});
