import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"

const userSchema = new Schema(
    {
        name :{
            type : String,
            required : true,
            unique : true,
            lowercase : true,
            index : true,
            trim : true
        },
        email :{
            type : String,
            required : true,
            unique : true,
            lowercase : true,
            trim : true,
            match : /^\S+@\S+\.\S+$/
        },
        
        password : {
            type : String,
            required : [true , 'Password is required'],
        },

        role : {
            type : mongoose.Schema.Types.ObjectId,
            ref : 'Role',
            required : true
        }
       
    },
    {
        timestamps : { createdAt: 'created_at', updatedAt: false }
    }
)

userSchema.pre("save" , async function(){
    if(!this.isModified("password")) return ;
    this.password = await bcrypt.hash(this.password ,10)
})

userSchema.methods.isPasswordCorrect = async function (password) {
    // return await bcrypt.compare(password , this.password)
    if(password===this.password){
        return true
    }else{
        return false
    }
}

userSchema.methods.generateAccessToken = function(){
    return jwt.sign(
        {
            _id : this._id,
            email : this.email,
            userName : this.userName,
            fullName : this.fullName
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn :  process.env.ACCESS_TOKEN_EXPIRY
        }
    )
}

export const User = mongoose.model("User" , userSchema)