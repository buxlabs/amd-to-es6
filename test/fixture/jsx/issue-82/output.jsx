import React from 'react';
import {mount} from 'enzyme';
import Component from '../path/to/Component';

const wrapper = mount(
  <Component
    someProp={true}
    otherProp={someVar}
  />
);
