import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup, act, fireEvent } from '@testing-library/react';
import { AppProvider, useAppDispatch, useAppState } from './context/AppProvider.jsx';
import { appReducer, initialState } from './context/appReducer.js';
import { ThemeToggle } from './components/ThemeToggle.jsx';
import { RecoilTelemetryHud } from './components/RecoilTelemetryHud.jsx';
import { useRealtimeRoom } from './hooks/useRealtimeRoom.js';
import { useWebMcpTools } from './hooks/useWebMcpTools.js';
import { setConsentHandler } from './agent/webmcpRuntime.js';
import { badgeState, calcZoneDelta, filterAndPaginateReels } from './lib/telemetry.js';

afterEach(() => {
  cleanup();
});

describe('Lab 5 Client Engineering Contracts', () => {
  it('appReducer is pure, deduplicates messages by _id, and guards room scope', () => {
    const s1 = appReducer(initialState, {
      type: 'APPEND_MESSAGE',
      payload: { _id: 'm1', roomId: 'appeal-hub', text: 'hello' },
    });
    const s2 = appReducer(s1, {
      type: 'APPEND_MESSAGE',
      payload: { _id: 'm1', roomId: 'appeal-hub', text: 'hello duplicate' },
    });
    const s3 = appReducer(s2, {
      type: 'APPEND_MESSAGE',
      payload: { _id: 'm2', roomId: 'hen-ho', text: 'wrong room' },
    });
    expect(s1.messages).toHaveLength(1);
    expect(s2.messages).toHaveLength(1);
    expect(s3.messages).toHaveLength(1);
    expect(initialState.messages).toHaveLength(0);
  });

  it('Split Context: ThemeToggle never re-renders on page shift, filter change, or incoming messages', () => {
    let toggleRenders = 0;

    function Driver() {
      const dispatch = useAppDispatch();
      return (
        <div>
          <button type="button" onClick={() => dispatch({ type: 'LOAD_MORE' })}>
            Next Page
          </button>
          <button type="button" onClick={() => dispatch({ type: 'SET_FILTER', payload: { player: 'Himass' } })}>
            Filter
          </button>
          <button
            type="button"
            onClick={() =>
              dispatch({ type: 'APPEND_MESSAGE', payload: { _id: 'msg-1', roomId: 'appeal-hub', text: 'ping' } })
            }
          >
            Push Msg
          </button>
        </div>
      );
    }

    const { getByText } = render(
      <AppProvider>
        <ThemeToggle onRender={() => { toggleRenders += 1; }} />
        <Driver />
      </AppProvider>,
    );

    expect(toggleRenders).toBe(1);
    fireEvent.click(getByText('Next Page'));
    fireEvent.click(getByText('Filter'));
    fireEvent.click(getByText('Push Msg'));
    expect(toggleRenders).toBe(1);
  });

  it('Zero-effect derived filtering, pagination, and RecoilTelemetryHud badge states', () => {
    const items = [
      { _id: '1', player: 'Himass', stage: 'PGS Group Stage' },
      { _id: '2', player: 'TanVuu', stage: 'PGS Group Stage' },
      { _id: '3', player: 'Himass', stage: 'PGS Grand Final' },
      { _id: '4', player: 'Himass', stage: 'Ranked Scrim' },
    ];
    const r = filterAndPaginateReels(items, { player: 'Himass', currentPage: 1, pageSize: 2 });
    expect(r.filtered).toHaveLength(3);
    expect(r.visibleItems.map((x) => x._id)).toEqual(['1', '3']);
    expect(r.hasMore).toBe(true);

    expect(badgeState(60.0)).toBe('NOMINAL');
    expect(badgeState(59.4)).toBe('NOMINAL');
    expect(badgeState(57.2)).toBe('MARGINAL');
    expect(badgeState(52.4)).toBe('DESYNC');
    expect(calcZoneDelta(14.2, 'SEA')).toBe(-0.3);

    const { getByText } = render(
      <RecoilTelemetryHud telemetry={{ fps: 60, verticalRecoilDeg: 14.2, syncOffsetMs: 0, recoilSeries: [14.2] }} zone="SEA" />,
    );
    expect(getByText('NOMINAL')).toBeTruthy();
  });

  it('useRealtimeRoom keeps exactly 1 socket across 20 messages and cleans up on unmount', () => {
    let createdCount = 0;
    let boundHandler = null;
    const unbindAll = vi.fn();
    const unsubscribe = vi.fn();
    const disconnect = vi.fn();

    const fakeFactory = () => {
      createdCount += 1;
      return {
        subscribe: () => ({
          bind: (_ev, fn) => {
            boundHandler = fn;
          },
          unbind_all: unbindAll,
        }),
        unsubscribe,
        disconnect,
      };
    };

    function Harness() {
      const { activeRoom, messages } = useAppState();
      useRealtimeRoom(activeRoom, fakeFactory);
      return <div data-testid="count">{messages.length}</div>;
    }

    const { getByTestId, unmount } = render(
      <AppProvider>
        <Harness />
      </AppProvider>,
    );

    expect(createdCount).toBe(1);
    act(() => {
      for (let i = 0; i < 20; i += 1) {
        boundHandler({ _id: `m-${i}`, roomId: 'appeal-hub', text: `msg ${i}` });
      }
    });
    expect(getByTestId('count').textContent).toBe('20');
    expect(createdCount).toBe(1);

    unmount();
    expect(unbindAll).toHaveBeenCalledTimes(1);
    expect(unsubscribe).toHaveBeenCalledWith('room-appeal-hub');
    expect(disconnect).toHaveBeenCalledTimes(1);
  });

  it('useWebMcpTools registers 4 tools, blocks mutation when user declines consent, and unregisters on unmount', async () => {
    function Harness() {
      useWebMcpTools({ token: 'dev.fake.token' });
      return null;
    }

    const { unmount } = render(
      <AppProvider>
        <Harness />
      </AppProvider>,
    );

    const names = navigator.modelContext.listTools().map((t) => t.name).sort();
    expect(names).toEqual([
      'compareBanTimeline',
      'draftCommunityAppeal',
      'queryEvidenceTelemetry',
      'sendSupportMessage',
    ]);

    const releaseConsent = setConsentHandler(async () => false);
    await expect(
      navigator.modelContext.invokeTool('draftCommunityAppeal', {
        reelId: 'aaaaaaaaaaaaaaaaaaaaaaaa',
        title: 'Valid appeal title',
        body: 'This appeal body is comfortably longer than twenty characters.',
      }),
    ).rejects.toThrow('Action canceled by user');
    releaseConsent();

    unmount();
    expect(navigator.modelContext.listTools()).toHaveLength(0);
  });
});
