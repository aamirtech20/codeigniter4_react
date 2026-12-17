<?php

namespace App\Controllers\Api;

use CodeIgniter\RESTful\ResourceController;
use App\Models\User;

class UserController extends ResourceController
{
    protected $format = 'json';

    public function index()
    {
        $model = new User();

        return $this->respond($model->findAll());
    }

    public function show($id = null)
    {
        $model = new User();

        $user = $model->find($id);

        if (!$user) {
            return $this->failNotFound('User not found');
        }

        return $this->respond($user);
    }

    public function create()
    {
        $model = new User();

        $data = $this->request->getJSON(true);

        if (!$model->insert($data)) {
            return $this->failValidationErrors($model->errors());
        }

        return $this->respondCreated([
            'message' => 'User created successfully',
            'id' => $model->getInsertID()
        ]);
    }

    public function update($id = null)
    {
        $model = new User();

        if (!$model->find($id)) {
            return $this->failNotFound('User not found');
        }

        $data = $this->request->getJSON(true);
        $result = $model->update($id, $data);

        if (!$result) {
            return $this->failValidationErrors($model->errors());
        }

        return $this->respond([
            'message' => 'User updated successfully'
        ]);
    }

    public function delete($id = null)
    {
        $model = new User();

        if (!$model->find($id)) {
            return $this->failNotFound('User not found');
        }

        $model->delete($id);

        return $this->respondDeleted([
            'message' => 'User deleted successfully'
        ]);
    }
}