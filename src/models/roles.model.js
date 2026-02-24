import mongoose from "mongoose";

const roleSchema = new mongoose.Schema(
    {
        name :{
            type : String ,
            enum : ['MANAGER', 'SUPPORT', 'USER'],
            required : true,
            unique : true
        }

    },
    {
        timestamps : true
    }
)

export const Role = mongoose.model("Role" , roleSchema)