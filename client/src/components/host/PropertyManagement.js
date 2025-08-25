import React, { useState, useEffect } from 'react';
import { Table, Button, Tag, Space, Modal, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import PropertyForm from './PropertyForm';

const PropertyManagement = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      const response = await api.get('/host/properties');
      setProperties(response.data.properties);
    } catch (err) {
      message.error('Failed to fetch properties');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (property) => {
    setEditingProperty(property);
    setModalVisible(true);
  };

  const handleDelete = async (propertyId) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this property?',
      content: 'This action cannot be undone.',
      okText: 'Yes, Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await api.delete(`/host/properties/${propertyId}`);
          message.success('Property deleted successfully');
          fetchProperties();
        } catch (err) {
          message.error('Failed to delete property');
        }
      }
    });
  };

  const handleModalClose = () => {
    setModalVisible(false);
    setEditingProperty(null);
  };

  const handleFormSuccess = () => {
    message.success(editingProperty ? 'Property updated successfully' : 'Property created successfully');
    fetchProperties();
    handleModalClose();
  };

  const columns = [
    {
      title: 'Property',
      dataIndex: 'title',
      key: 'title',
      render: (text, record) => (
        <div className="property-info">
          <img 
            src={record.images[0] || '/default-property.jpg'} 
            alt={record.title} 
            className="property-thumbnail"
          />
          <div className="property-details">
            <div className="property-title">{record.title}</div>
            <div className="property-location">{record.location.address}</div>
          </div>
        </div>
      )
    },
    {
      title: 'Type',
      dataIndex: 'propertyType',
      key: 'propertyType',
      render: (type) => <Tag color="blue">{type}</Tag>
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      render: (price) => `$${price}/night`
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        let color = status === 'active' ? 'green' : 'volcano';
        return <Tag color={color}>{status.toUpperCase()}</Tag>;
      }
    },
    {
      title: 'Bookings',
      dataIndex: 'bookingCount',
      key: 'bookingCount',
      render: (count) => `${count} bookings`
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button 
            icon={<EyeOutlined />} 
            size="small"
            onClick={() => window.open(`/property/${record._id}`, '_blank')}
          >
            View
          </Button>
          <Button 
            icon={<EditOutlined />} 
            size="small"
            onClick={() => handleEdit(record)}
          >
            Edit
          </Button>
          <Button 
            icon={<DeleteOutlined />} 
            size="small" 
            danger
            onClick={() => handleDelete(record._id)}
          >
            Delete
          </Button>
        </Space>
      )
    }
  ];

  return (
    <div className="property-management">
      <div className="page-header">
        <h2>My Properties</h2>
        <Button 
          type="primary" 
          icon={<PlusOutlined />}
          onClick={() => setModalVisible(true)}
        >
          Add New Property
        </Button>
      </div>

      <Table 
        columns={columns} 
        dataSource={properties} 
        loading={loading}
        rowKey="_id"
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingProperty ? 'Edit Property' : 'Add New Property'}
        visible={modalVisible}
        onCancel={handleModalClose}
        footer={null}
        width={800}
      >
        <PropertyForm 
          property={editingProperty}
          onSuccess={handleFormSuccess}
          onCancel={handleModalClose}
        />
      </Modal>
    </div>
  );
};

export default PropertyManagement;