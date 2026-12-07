/**
 * What must not compile of the public remote `web` in read/sources.ts, and of a remote at all.
 *
 * Each case is an `expect(...).type` assertion. A refused call stands beside a valid form of the
 * same call, so the refusal cannot pass for an unrelated reason. Run with `pnpm test`, through
 * TSTyche.
 *
 * @example pnpm exec tstyche tests/api/sources.api.tst.ts
 */
import { z } from 'zod';
import { describe, expect, test } from 'tstyche';
import { bearer, remote } from '@honeyglass/adx';
import type { Remote, Request } from '@honeyglass/adx';
import { web } from '../../read/sources.ts';

const tracker = remote('tracker', { label: 'the tracker', url: 'https://tracker.example.com' });
declare const flag: boolean;

describe('the public remote web', () => {
  test('sends nothing: post, put, patch and delete are unknown', () => {
    expect(web.post).type.toBe<unknown>();
    expect(web.put).type.toBe<unknown>();
    expect(web.patch).type.toBe<unknown>();
    expect(web.delete).type.toBe<unknown>();
  });

  test('reads a URL only with the field that named it', () => {
    expect(web.get).type.toBeCallableWith('https://jobs.example.com/1', 'bytes', { at: 'source' });
    expect(web.get).type.not.toBeCallableWith('https://jobs.example.com/1', 'bytes');
  });
});

describe('remote', () => {
  test('refuses a token, a URL of its own or redirects on the wrong form', () => {
    expect(remote).type.toBeCallableWith('web', { label: 'the web', public: true, redirects: 2 });
    expect(remote).type.toBeCallableWith('tracker', {
      label: 'the tracker',
      url: 'https://tracker.example.com',
      auth: bearer('TRACKER_TOKEN'),
    });
    // a public remote takes no token
    expect(remote).type.not.toBeCallableWith('web', {
      label: 'the web',
      public: true,
      auth: bearer('WEB_TOKEN'),
    });
    // a public remote takes no URL of its own
    expect(remote).type.not.toBeCallableWith('web', {
      label: 'the web',
      public: true,
      url: 'https://jobs.example.com',
    });
    // only a public remote follows redirects
    expect(remote).type.not.toBeCallableWith('tracker', {
      label: 'the tracker',
      url: 'https://tracker.example.com',
      redirects: 2,
    });
  });

  test('requires label, the words a message names it by', () => {
    expect(remote).type.not.toBeCallableWith('tracker', { url: 'https://tracker.example.com' });
  });

  test('refuses the keys of the other form from an object that is no literal too', () => {
    // TypeScript checks no excess key of such an object, so the two forms check it themselves.
    const open = { label: 'the web', public: true as const };
    const served = { label: 'the tracker', url: 'https://tracker.example.com' };
    expect(remote).type.toBeCallableWith('web', open);
    expect(remote).type.toBeCallableWith('tracker', served);
    const both = { label: 'the web', url: 'https://jobs.example.com', public: true as const };
    // a URL and public together are neither form, so nothing is sent through it
    expect(remote).type.not.toBeCallableWith('jobs', both);
    const tokened = { label: 'the web', public: true as const, auth: bearer('WEB_TOKEN') };
    // a public remote takes no token, from a variable too
    expect(remote).type.not.toBeCallableWith('web', tokened);
    const redirected = { label: 'the tracker', url: 'https://tracker.example.com', redirects: 3 };
    // only a public remote follows redirects, from a variable too
    expect(remote).type.not.toBeCallableWith('tracker', redirected);
  });
});

describe('Remote alone, as a tool lists its remotes', () => {
  test('is either form, so nothing can be called on it, and it passes for neither form', () => {
    const either: Remote = web;
    // a send of either form may be no send
    expect(either.post).type.toBe<unknown>();
    // the read of either form takes neither arguments
    expect(either.get).type.toBe<unknown>();
    expect<Remote<false>>().type.toBeAssignableFrom(tracker);
    // the public remote does not pass for a server through Remote
    expect<Remote<false>>().type.not.toBeAssignableFrom(either);
    expect<Remote<true>>().type.toBeAssignableFrom(web);
    // a server remote does not pass for a public one through Remote
    expect<Remote<true>>().type.not.toBeAssignableFrom<Remote>();
  });
});

describe('where the two forms meet, in a union or as a function handed on', () => {
  test('a public send stays unknown', () => {
    // a ternary of the two forms has no send
    expect((flag ? web : tracker).post).type.toBe<unknown>();
    // nor has an array of them
    for (const each of [web, tracker]) expect(each.delete).type.toBe<unknown>();
    expect<(path: readonly string[], body: unknown) => Request>().type.toBeAssignableFrom(
      tracker.post,
    );
    // a public send is no function
    expect<(path: readonly string[], body: unknown) => Request>().type.not.toBeAssignableFrom(
      web.post,
    );
    const sends = [tracker.post, web.post];
    expect(tracker.post).type.toBeCallableWith(['jobs'], {});
    // a list of sends of both forms holds one that is no function
    expect(sends[1]).type.toBe<unknown>();
    function patched<R extends Remote<true> | Remote<false>>(either: R) {
      // a remote bound by both forms has no send
      expect(either.patch).type.toBe<unknown>();
    }
    const handed = <F extends (...args: never[]) => unknown>(f: F) => f;
    expect(handed).type.toBeCallableWith(tracker.post);
    // a public send passes for no function a helper takes
    expect(handed).type.not.toBeCallableWith(web.post);
    expect(Reflect.apply).type.toBeCallableWith(tracker.post, tracker, [['jobs'], {}]);
    // nor for one Reflect.apply calls
    expect(Reflect.apply).type.not.toBeCallableWith(web.post, web, [['jobs'], {}]);
    void patched;
  });

  test('a read of both forms takes the arguments of neither', () => {
    expect(tracker.get).type.toBeCallableWith(['jobs'], z.unknown());
    expect(web.get).type.toBeCallableWith('https://jobs.example.com/1', 'text', { at: 'source' });
    expect((flag ? web : tracker).get).type.not.toBeCallableWith(['jobs'], z.unknown());
    // nor a URL
    expect((flag ? web : tracker).get).type.not.toBeCallableWith(
      'https://jobs.example.com/1',
      'text',
      { at: 'source' },
    );
  });
});
