import React, { useState } from 'react';
import { Form, Input, DatePicker, Button, Card, Divider, Alert, Modal } from 'antd';
import { CalendarOutlined, UserOutlined, DollarOutlined } from '@ant-design/icons';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';

const { RangePicker } = DatePicker;

const BookingForm = ({ property, visible, onCancel, onSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  const calculateTotal = (checkIn, checkOut, pricePerNight) => {
    if (!checkIn || !checkOut) return 0;
    
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    return nights * pricePerNight;
  };

  const handleBooking = async (values) => {
    if (!user) {
      setError('Please login to book this property');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const bookingData = {
        propertyId: property._id,
        checkIn: values.dates[0].format('YYYY-MM-DD'),
        checkOut: values.dates[1].format('YYYY-MM-DD'),
        guests: values.guests,
        totalPrice: calculateTotal(values.dates[0], values.dates[1], property.price),
        message: values.message || ''
      };

      const response = await api.post('/bookings', bookingData);
      
      onSuccess(response.data.booking);
    } catch (err) {
      setError(err.response?.data?.error || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={`Book ${property.title}`}
      visible={visible}
      onCancel={onCancel}
      footer={null}
      width={600}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleBooking}
        initialValues={{
          guests: 1
        }}
      >
        {error && <Alert message={error} type="error" style={{ marginBottom: 16 }} />}
        
        <Form.Item
          label="Dates"
          name="dates"
          rules={[{ required: true, message: 'Please select check-in and check-out dates' }]}
        >
          <RangePicker style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          label="Number of Guests"
          name="guests"
          rules={[{ required: true, message: 'Please select number of guests' }]}
        >
          <Input type="number" min={1} max={property.maxGuests} />
        </Form.Item>

        <Form.Item label="Message to Host (Optional)" name="message">
          <Input.TextArea rows={3} placeholder="Tell the host about your trip purpose or any special requests..." />
        </Form.Item>

        <Divider />

        <div className="price-breakdown">
          <h4>Price Breakdown</h4>
          <div className="price-item">
            <span>${property.price} x <span id="nights">0</span> nights</span>
            <span id="base-price">$0</span>
          </div>
          <div className="price-item">
            <span>Cleaning fee</span>
            <span>${property.cleaningFee || 0}</span>
          </div>
          <div className="price-item">
            <span>Service fee</span>
            <span id="service-fee">$0</span>
          </div>
          <Divider />
          <div className="price-total">
            <span>Total</span>
            <span id="total-price">$0</span>
          </div>
        </div>

        <Form.Item style={{ marginTop: 24 }}>
          <Button 
            type="primary" 
            htmlType="submit" 
            loading={loading} 
            block 
            size="large"
            icon={<DollarOutlined />}
          >
            Confirm Booking
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default BookingForm;