'use client';

import { useEffect, useState } from 'react';
import * as React from 'react';
import * as ReactDOM from 'react-dom';
import type { ReactifiedModule } from '@yandex/ymaps3-types/reactify/reactify';

type ReactifiedApi = ReactifiedModule<typeof ymaps3>;

export function useYmapsReactify() {
  const [reactifiedApi, setReactifiedApi] = useState<ReactifiedApi>();

  useEffect(() => {
    if (typeof ymaps3 === 'undefined') {
      return;
    }

    Promise.all([ymaps3.import('@yandex/ymaps3-reactify'), ymaps3.ready]).then(
      ([{ reactify }]) => {
        setReactifiedApi(reactify.bindTo(React, ReactDOM).module(ymaps3));
      },
    ).catch((error) => {
      console.error(error);
    });
  }, []);

  return reactifiedApi;
}
