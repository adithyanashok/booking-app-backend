import Service from "../models/service.model.js";

export const addService = async (req, res, next) => {
    try {
        const { name, description, duration, amount, image } = req.body;
        if (!name || !description || !duration || !amount || !image) {
            const error = new Error("All fields are required");
            error.statusCode = 400;
            next(error);
        }
        const service = await Service.create({ name, description, duration, amount, image });
        res.status(201).json({
            success: true,
            message: "New service added",
            service,
        })
    } catch (error) {
        next(error);
    }
}

export const getAllServices = async (req, res, next) => {
    try {
        const services = await Service.find();
        res.status(200).json({
            success: true,
            message: "Services fetched",
            services,
        })
    } catch (error) {
        next(error);
    }
}

export const updateService = async (req, res, next) => {

    try {
        const { serviceId } = req.params;

        const newService = req.body;
        const services = await Service.findById(serviceId);
        if (!services) {
            const error = new Error("Service not found");
            error.statusCode = 404;
            next(error);

        }

        const updatedService = await Service.findByIdAndUpdate(
            serviceId, {
            $set: newService
        }, {
            new: true, runValidators: true
        },)
        res.status(200).json({
            success: true,
            message: "service updated successfully",
            data: updatedService,
        });
    } catch (error) {
        next(error);
    }
}

export const deleteService = async (req, res, next) => {

    try {
        const { serviceId } = req.params;

        const services = await Service.findById(serviceId);
        if (!services) {
            const error = new Error("Service not found");
            error.statusCode = 404;
            next(error);

        }

        await Service.findByIdAndDelete(
            serviceId)
        res.status(200).json({
            success: true,
            message: "Deleted",
        });
    } catch (error) {
        next(error);
    }
}