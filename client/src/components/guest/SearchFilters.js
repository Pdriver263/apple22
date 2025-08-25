import React, { useState } from 'react';
import { Form, Input, Slider, Select, Button, DatePicker, Row, Col } from 'antd';
import { FilterOutlined } from '@ant-design/icons';

const { RangePicker } = DatePicker;
const { Option } = Select;

const SearchFilters = ({ onFilterChange, loading }) => {
  const [form] = Form.useForm();

  const handleFilterChange = (changedValues, allValues) => {
    onFilterChange(allValues);
  };

  const resetFilters = () => {
    form.resetFields();
    onFilterChange({});
  };

  return (
    <div className="search-filters">
      <Form
        form={form}
        layout="vertical"
        onValuesChange={handleFilterChange}
        initialValues={{
          priceRange: [0, 1000],
          guests: 1,
          propertyType: 'any'
        }}
      >
        <Row gutter={16}>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Form.Item label="Location" name="location">
              <Input placeholder="Where are you going?" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Form.Item label="Check-in/Check-out" name="dates">
              <RangePicker style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Form.Item label="Guests" name="guests">
              <Select>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                  <Option key={num} value={num}>{num} {num > 1 ? 'guests' : 'guest'}</Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Form.Item label="Property Type" name="propertyType">
              <Select>
                <Option value="any">Any type</Option>
                <Option value="apartment">Apartment</Option>
                <Option value="house">House</Option>
                <Option value="villa">Villa</Option>
                <Option value="condo">Condo</Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={24}>
            <Form.Item label="Price Range (per night)" name="priceRange">
              <Slider
                range
                min={0}
                max={1000}
                step={10}
                marks={{
                  0: '$0',
                  250: '$250',
                  500: '$500',
                  750: '$750',
                  1000: '$1000+'
                }}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Form.Item label="Bedrooms" name="bedrooms">
              <Select>
                <Option value="any">Any</Option>
                <Option value="1">1</Option>
                <Option value="2">2</Option>
                <Option value="3">3</Option>
                <Option value="4">4+</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Form.Item label="Bathrooms" name="bathrooms">
              <Select>
                <Option value="any">Any</Option>
                <Option value="1">1</Option>
                <Option value="2">2</Option>
                <Option value="3">3+</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Form.Item label="Amenities" name="amenities">
              <Select mode="multiple" placeholder="Select amenities">
                <Option value="wifi">WiFi</Option>
                <Option value="kitchen">Kitchen</Option>
                <Option value="parking">Free Parking</Option>
                <Option value="pool">Pool</Option>
                <Option value="air_conditioning">Air Conditioning</Option>
                <Option value="heating">Heating</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={8} lg={6}>
            <Form.Item>
              <Button 
                type="default" 
                onClick={resetFilters} 
                style={{ marginTop: '30px' }}
                icon={<FilterOutlined />}
              >
                Reset Filters
              </Button>
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </div>
  );
};

export default SearchFilters;