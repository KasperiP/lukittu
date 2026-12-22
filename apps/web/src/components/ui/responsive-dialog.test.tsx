import { render } from '@testing-library/react';

import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogTitle,
} from './responsive-dialog';

const mockUseMediaQuery = jest.fn<boolean, [string]>();

jest.mock('@/hooks/useMediaQuery', () => ({
  useMediaQuery: (query: string) => mockUseMediaQuery(query),
}));

describe('ResponsiveDialog', () => {
  it('renders sub-components with the root variant when media query reads disagree', () => {
    mockUseMediaQuery.mockReturnValueOnce(true).mockReturnValue(false);

    expect(() =>
      render(
        <ResponsiveDialog open={false}>
          <ResponsiveDialogContent>
            <ResponsiveDialogTitle>Title</ResponsiveDialogTitle>
          </ResponsiveDialogContent>
        </ResponsiveDialog>,
      ),
    ).not.toThrow();
  });

  it('renders the drawer variant on mobile', () => {
    mockUseMediaQuery.mockReturnValue(false);

    expect(() =>
      render(
        <ResponsiveDialog open={false}>
          <ResponsiveDialogContent>
            <ResponsiveDialogTitle>Title</ResponsiveDialogTitle>
          </ResponsiveDialogContent>
        </ResponsiveDialog>,
      ),
    ).not.toThrow();
  });
});
