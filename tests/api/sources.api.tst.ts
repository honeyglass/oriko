/**
 * What must not compile of the public remote `web` in read/sources.ts, and of a remote at all.
 *
 * Each case that must not compile has a `@ts-expect-error` with a fragment of the one error it
 * expects, which TSTyche checks. Run with `pnpm test`, through TSTyche.
 *
 * @example pnpm exec tstyche tests/api/sources.api.tst.ts
 */
import { z } from 'zod';
import { describe, test } from 'tstyche';
import { bearer, remote } from '@honeyglass/adx';
import type { Remote, Request } from '@honeyglass/adx';
import { web } from '../../read/sources.ts';

const tracker = remote('tracker', { as: 'the tracker', url: 'https://tracker.example.com' });
declare const flag: boolean;

describe('the public remote web', () => {
  test('sends nothing: post, put, patch and delete are unknown', () => {
    // @ts-expect-error 'web.post' is of type 'unknown'
    web.post(['jobs'], {});
  });

  test('reads an address only with the field that named it', () => {
    // @ts-expect-error Expected 3 arguments, but got 2
    void web.get('https://jobs.example.com/1', 'bytes');
  });
});

describe('remote', () => {
  test('refuses a token, an address of its own or redirects on the wrong form', () => {
    // a public remote takes no token
    // @ts-expect-error Type 'Auth' is not assignable to type 'undefined'
    remote('web', { as: 'the web', public: true, auth: bearer('WEB_TOKEN') });
    // a public remote takes no address of its own
    // @ts-expect-error Overload 2 of 2...Type 'string' is not assignable to type 'undefined'
    remote('web', { as: 'the web', public: true, url: 'https://jobs.example.com' });
    // only a public remote follows redirects
    // @ts-expect-error Type 'number' is not assignable to type 'undefined'
    remote('tracker', { as: 'the tracker', url: 'https://tracker.example.com', redirects: 2 });
  });

  test('needs as, the words a message names it by', () => {
    // @ts-expect-error Property 'as' is missing
    remote('tracker', { url: 'https://tracker.example.com' });
  });

  test('refuses the keys of the other form from an object that is no literal too', () => {
    // TypeScript checks no excess key of such an object, so the two forms check it themselves.
    const both = { as: 'the web', url: 'https://jobs.example.com', public: true as const };
    // an address and public together are neither form, so nothing is sent through it
    // @ts-expect-error Types of property 'public' are incompatible...'url' are incompatible
    remote('jobs', both).post(['jobs'], {});
    const tokened = { as: 'the web', public: true as const, auth: bearer('WEB_TOKEN') };
    // a public remote takes no token, from a variable too
    // @ts-expect-error Types of property 'auth' are incompatible
    remote('web', tokened);
    const redirected = { as: 'the tracker', url: 'https://tracker.example.com', redirects: 3 };
    // only a public remote follows redirects, from a variable too
    // @ts-expect-error Types of property 'redirects' are incompatible
    remote('tracker', redirected);
  });
});

describe('Remote alone, as a tool lists its remotes', () => {
  test('is either form, so nothing can be called on it, and it passes for neither form', () => {
    const either: Remote = web;
    // a send of either form may be no send
    // @ts-expect-error 'either.post' is of type 'unknown'
    either.post(['jobs'], {});
    // the read of either form takes neither arguments
    // @ts-expect-error 'either.get' is of type 'unknown'
    void either.get(['jobs'], z.unknown());
    // the public remote does not pass for a server through Remote
    // @ts-expect-error Type 'Remote<boolean>' is not assignable to type 'Remote<false>'
    const server: Remote<false> = either;
    // a server remote does not pass for a public one through Remote
    // @ts-expect-error Type 'Remote<boolean>' is not assignable to type 'Remote<true>'
    const open: Remote<true> = tracker as Remote;
    void [server, open];
  });
});

describe('where the two forms meet, in a union or as a function handed on', () => {
  test('a public send stays unknown', () => {
    // a ternary of the two forms has no send
    // @ts-expect-error Object is of type 'unknown'
    (flag ? web : tracker).post(['jobs'], {});
    // nor has an array of them
    // @ts-expect-error 'each.delete' is of type 'unknown'
    for (const each of [web, tracker]) each.delete(['jobs']);
    // a public send is no function
    // @ts-expect-error Type 'unknown' is not assignable to type '(path: readonly string[]
    const send: (path: readonly string[], body: unknown) => Request = web.post;
    const sends = [tracker.post, web.post];
    // a list of sends of both forms holds one that is no function
    // @ts-expect-error This expression is not callable
    sends[1]?.(['jobs'], {});
    function patched<R extends Remote<true> | Remote<false>>(either: R) {
      // a remote bound by both forms has no send
      // @ts-expect-error 'either.patch' is of type 'unknown'
      return either.patch(['jobs'], {});
    }
    const handed = <F extends (...args: never[]) => unknown>(f: F) => f;
    // a public send passes for no function a helper takes
    // @ts-expect-error Argument of type 'unknown' is not assignable to parameter of type '(...args
    handed(web.post);
    // nor for one Reflect.apply calls
    // @ts-expect-error Argument of type 'unknown' is not assignable to parameter of type 'Function'
    Reflect.apply(web.post, web, [['jobs'], {}]);
    void [send, patched];
  });

  test('a read of both forms takes the arguments of neither', () => {
    // @ts-expect-error Expected 3 arguments, but got 2
    void (flag ? web : tracker).get(['jobs'], z.unknown());
    // nor an address
    // @ts-expect-error parameter of type 'string & Path'
    void (flag ? web : tracker).get('https://jobs.example.com/1', 'text', { at: 'source' });
  });
});
