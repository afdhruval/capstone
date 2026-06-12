import express from "express"
import fs from "fs"
import morgan from "morgan"

const app = express()

const WORKDIR = "/workspace"

app.use(morgan("dev"))


app.get("/", (req, res) => {
    return res.status(200).json({
        message: "Hello World"
    })
})

app.get("/list-files", async (req, res) => {

    const elements = await fs.promises.readdir(WORKDIR)

    res.status(200).json({
        message: "Elements is working directory",
        elements
    })

})

export default app