/**
 * Copyright (c) 2022 BlockDev AG
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import { Option } from '../../types/common'
import { default as RSelect } from 'react-select'
import zIndexes from '../../constants/z-indexes'

const COLORS = {
  text: '#3C3857',
  textSecondary: '#5A597D',
  placeholder: '#5A597D',
  selectedOrFocused: '#5A597D',
  bgMenu: '#FFFFFF',
  bgControl: '#FFFFFF',
  bgSelected: '#9090BB4C',
  bgFocused: '#9090BB19',
}

interface Props {
  id?: string
  placeholder?: string
  options?: Option[]
  onChange?: (value: Option) => void
  value?: Option
  isClearable?: boolean
  isSearchable?: boolean
}

export const Select = ({
  options = [],
  onChange = () => {},
  value,
  id,
  isClearable,
  placeholder,
  isSearchable,
}: Props) => {
  return (
    <RSelect<Option>
      styles={{
        singleValue: (p, s) => ({ ...p, color: COLORS.text, minWidth: '70px' }),
        placeholder: (p, s) => ({ ...p, color: COLORS.placeholder }),
        noOptionsMessage: (p, s) => ({ ...p, color: COLORS.textSecondary }),
        indicatorSeparator: (p, s) => ({ ...p, width: '0px' }),
        option: (p, s) => {
          return {
            ...p,
            color: s.isSelected || s.isFocused ? COLORS.selectedOrFocused : COLORS.text,
            backgroundColor: `${s.isSelected ? COLORS.bgSelected : s.isFocused ? COLORS.bgFocused : COLORS.bgMenu}`,
            borderRadius: '5px',
            marginBottom: '5px',
            minWidth: '80px',
          }
        },
        control: (p, s) => ({
          ...p,
          color: COLORS.text,
          backgroundColor: COLORS.bgControl,
          borderRadius: '10px',
          minWidth: '80px',
        }),
        menuList: (p, s) => ({
          ...p,
          backgroundColor: COLORS.bgMenu,
          color: COLORS.text,
          borderRadius: '15px',
          minWidth: '80px',
        }),
        menuPortal: (p) => ({ ...p, zIndex: zIndexes.selectMenu }),
        menu: (p, s) => ({
          ...p,
          backgroundColor: COLORS.bgMenu,
          borderRadius: '15px',
          padding: '5px',
        }),
      }}
      menuPortalTarget={document.body}
      menuPosition="fixed"
      classNamePrefix="select"
      closeMenuOnScroll={(e) => !(e.target instanceof Element && e.target.closest('.select__menu-list'))}
      id={id}
      value={value}
      options={options}
      isClearable={isClearable}
      placeholder={placeholder}
      isSearchable={isSearchable}
      onChange={(o) => onChange(o as Option)}
    />
  )
}
