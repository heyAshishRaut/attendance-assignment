const health = async (req, res) => {
    return res.status(200).json({
        success: true,
        data: {
            message: "Welcome!"
        }
    })
}

export { health }