export const UserRolesEnum = {
    ADMIN: "admin",
    PROJECT_ADMIN: "project_admin",
    MEMBER: "member"
}

export const AvailableUserRoles = Object.values(UserRolesEnum);

export const TaskStatusEnum = {
    TODO: "todo", 
    IN_PROGRESS: "in_progess",
    DONE: "done"
}

export const AvailableTaskStatus = Object.values(TaskStatusEnum);

//these will provide an array of values in the above object so 
//if someone need the object he can import that and if anyone need
//the values he can import this