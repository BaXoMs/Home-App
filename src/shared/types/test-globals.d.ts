declare function describe(name: string, fn: () => void): void;
declare function it(name: string, fn: () => void | Promise<void>): void;
declare function beforeEach(fn: () => void | Promise<void>): void;
declare function expect(actual: any): any;

declare module 'react-native-svg' {
  import React from 'react';
  export const Svg: React.ComponentType<any>;
  export const Circle: React.ComponentType<any>;
  export default Svg;
}
